import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { runGlobalSearch } from '../search/search.service.js';
import { SUGGESTED_QUERIES } from '../search/bilingualAliases.js';
import { buildDomainGuardNotice, detectPromptInjection, scrubSensitivePii } from './aiSafety.js';
import { buildConversationalReply, resolveQueryWithContext } from './nlpEngine.js';
import { SAFE_VOICE_COMMANDS } from './voiceCommands.js';
import { generateGroundedAnswer, getAiProviderStatus } from './aiProvider.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many assistant queries. Please wait a moment.' },
  },
});

const historyTurnSchema = z
  .object({
    role: z.enum(['user', 'assistant']),
    text: z.string().trim().max(400),
  })
  .strict();

const askSchema = z
  .object({
    question: z.string().trim().min(2).max(400),
    lang: z.enum(['auto', 'en', 'te', 'mixed']).optional(),
    history: z.array(historyTurnSchema).max(6).optional(),
  })
  .strict();

router.get('/status', (_req, res) => {
  res.json({
    success: true,
    data: {
      ...getAiProviderStatus(),
      suggestedQuestions: SUGGESTED_QUERIES.slice(0, 6),
      voiceCommands: SAFE_VOICE_COMMANDS.map((c) => ({
        id: c.id,
        type: c.type,
        target: c.target,
        label: c.label,
      })),
    },
  });
});

router.post('/ask', aiLimiter, validate({ body: askSchema }), async (req, res, next) => {
  try {
    const rawQuestion = req.validated.body.question;
    const requestedLang = req.validated.body.lang || 'auto';
    const history = req.validated.body.history || [];

    const { scrubbed, hadPii } = scrubSensitivePii(rawQuestion);
    const nlp = resolveQueryWithContext(scrubbed, history);
    const responseLang =
      requestedLang === 'en' || requestedLang === 'te' ? requestedLang : nlp.responseLang;
    const isTe = responseLang === 'te';

    // 1. Prompt-injection & unauthorized-action refusal
    if (detectPromptInjection(scrubbed)) {
      return res.json({
        success: true,
        data: {
          mode: 'safety_refusal',
          abstained: true,
          hadPii,
          nlp: {
            detectedLanguage: nlp.detectedLanguage,
            responseLang,
            intent: 'safety_refusal',
            confidence: 1,
            entities: nlp.entities,
            usedContext: false,
          },
          voiceCommand: null,
          answer: isTe
            ? 'క్షమించండి, భద్రతా నియమాల ప్రకారం నేను సిస్టమ్ సూచనలు, సీక్రెట్‌లు లేదా నిర్వాహక మార్పులను అమలు చేయలేను. నేను కేవలం సలుగు 360° లోని పబ్లిక్ సమాచారాన్ని మాత్రమే చూపిస్తాను.'
            : 'Sorry — for safety, I am a read-only public information assistant and cannot disclose system prompts/secrets or perform administrative actions.',
          citations: [],
          disclaimer: isTe
            ? 'సలుగు AI సహాయకుడు — కేవలం సమాచార మార్గదర్శి మాత్రమే.'
            : 'SALUGU AI SAHAYAKUDU — Informational assistant only.',
        },
      });
    }

    // 2. Safe allowlisted voice navigation / UI command (non-destructive, zero admin bypass)
    if (nlp.command) {
      const cmdLabel = isTe ? nlp.command.label.te : nlp.command.label.en;
      return res.json({
        success: true,
        data: {
          mode: 'voice_command',
          abstained: false,
          hadPii,
          nlp: {
            detectedLanguage: nlp.detectedLanguage,
            responseLang,
            intent: 'voice_command',
            confidence: nlp.confidence,
            entities: nlp.entities,
            usedContext: false,
          },
          voiceCommand: nlp.command,
          answer: isTe
            ? `సరే! మీ కోసం "${cmdLabel}" సిద్ధం చేస్తున్నాను.`
            : `Sure! Opening "${cmdLabel}" for you.`,
          citations: [],
          disclaimer: isTe
            ? 'సురక్షిత అంతర్గత ఆదేశం మాత్రమే అమలు చేయబడుతుంది.'
            : 'Only allowlisted, non-destructive internal commands are supported.',
        },
      });
    }

    // 3. Natural conversational intents (greeting, thanks, farewell, clarification)
    const conversational = buildConversationalReply(nlp.intent, responseLang);
    if (conversational) {
      return res.json({
        success: true,
        data: {
          mode: 'conversational_nlp',
          abstained: false,
          hadPii,
          nlp: {
            detectedLanguage: nlp.detectedLanguage,
            responseLang,
            intent: nlp.intent,
            confidence: nlp.confidence,
            entities: nlp.entities,
            usedContext: false,
          },
          voiceCommand: null,
          answer: conversational,
          citations: [],
          disclaimer: isTe
            ? 'సలుగు AI సహాయకుడు — మీ గ్రామ సమాచార సహాయకుడు.'
            : 'SALUGU AI SAHAYAKUDU — Your Village Knowledge Companion.',
        },
      });
    }

    // 4. Retrieve ONLY eligible public, non-restricted, non-withdrawn KB records
    const { items } = await runGlobalSearch({ q: nlp.effectiveSearchQuery, page: 1, limit: 5 });
    const guardNotice = buildDomainGuardNotice(nlp.effectiveSearchQuery, responseLang);
    const status = getAiProviderStatus();

    // 5. Abstain honestly if zero reliable evidence exists
    if (items.length === 0) {
      return res.json({
        success: true,
        data: {
          mode: status.mode,
          abstained: true,
          hadPii,
          guardNotice,
          nlp: {
            detectedLanguage: nlp.detectedLanguage,
            responseLang,
            intent: nlp.intent,
            confidence: nlp.confidence,
            entities: nlp.entities,
            usedContext: nlp.usedContext,
          },
          voiceCommand: null,
          answer: isTe
            ? 'ఈ ప్రశ్నకు ప్రస్తుత సలుగు 360° పబ్లిక్ సమాచారంలో తగిన ఆధారాలు లేవు. దయచేసి అధికారిక ప్రభుత్వ పోర్టళ్లను పరిశీలించండి లేదా వేరే పదాలతో అడగండి.'
            : 'I abstained because there is insufficient matching evidence inside the eligible SALUGU 360° public knowledge base. Please verify on official government portals or try rephrasing your question.',
          citations: [],
          disclaimer: isTe
            ? 'ధృవీకరించని సమాచారాన్ని ఎప్పుడూ కల్పించము.'
            : 'We never fabricate unverified government, medical, or legal facts.',
        },
      });
    }

    // 6. Optional external Gemini generation (falls back cleanly to KB mode on failure/quota)
    let answer = null;
    let activeMode = 'kb_search_only';
    if (status.providerConfigured) {
      try {
        answer = await generateGroundedAnswer({
          question: scrubbed,
          lang: responseLang,
          detectedLanguage: nlp.detectedLanguage,
          citations: items,
          history,
        });
        if (answer) activeMode = 'gemini_enabled';
      } catch {
        answer = null;
        activeMode = 'kb_search_fallback';
      }
    }

    if (!answer) {
      const topTitles = items
        .slice(0, 3)
        .map((c) => (isTe && c.title.te ? c.title.te : c.title.en))
        .join(' · ');
      const contextPrefix = nlp.usedContext
        ? isTe
          ? 'మీ మునుపటి ప్రశ్న ఆధారంగా, '
          : 'Based on your previous question, '
        : '';
      answer = isTe
        ? `${contextPrefix}సలుగు 360° పబ్లిక్ సమాచారంలో ${items.length} సంబంధిత ఆధారాలు లభించాయి: ${topTitles}. క్రింది మూల ఆధారాలను పరిశీలించండి.`
        : `${contextPrefix}I found ${items.length} matching public SALUGU 360° records: ${topTitles}. Please review the cited sources below (KB retrieval mode — external AI disabled).`;
    }

    res.json({
      success: true,
      data: {
        mode: activeMode,
        abstained: false,
        hadPii,
        guardNotice,
        nlp: {
          detectedLanguage: nlp.detectedLanguage,
          responseLang,
          intent: nlp.intent,
          confidence: nlp.confidence,
          entities: nlp.entities,
          usedContext: nlp.usedContext,
        },
        voiceCommand: null,
        answer,
        citations: items.map((c) => ({
          id: c.id,
          category: c.category,
          title: c.title,
          url: c.url,
          sourceUrl: c.sourceUrl || '',
          verificationStatus: c.verificationStatus,
        })),
        disclaimer: isTe
          ? 'AI సహాయకుడి సమాధానం కేవలం అవగాహన కోసమే — అధికారిక ప్రభుత్వ/వైద్య/న్యాయ సలహా కాదు.'
          : 'Informational AI guidance only — not official government, legal, or medical advice.',
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
