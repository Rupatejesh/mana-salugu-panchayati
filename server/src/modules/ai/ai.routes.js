import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { runGlobalSearch } from '../search/search.service.js';
import { SUGGESTED_QUERIES } from '../search/bilingualAliases.js';
import {
  buildDomainGuardNotice,
  detectPromptInjection,
  sanitizeUnexpectedScriptChars,
  scrubSensitivePii,
} from './aiSafety.js';
import { buildConversationalReply, resolveQueryWithContext } from './nlpEngine.js';
import { SAFE_VOICE_COMMANDS } from './voiceCommands.js';
import { generateGroundedAnswer, getAiProviderStatusAsync } from './aiProvider.js';
import { getPiperTtsStatus, synthesizeTeluguSpeech } from './ttsProvider.js';
import {
  loadPronunciationDictionary,
  normalizeTeluguSpeechText,
  savePronunciationDictionary,
} from './teluguSpeechNormalizer.js';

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
    skipLlm: z.boolean().optional(),
  })
  .strict();

const ttsLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TTS_RATE_LIMITED',
      message: 'Too many speech synthesis requests. Please wait a moment.',
    },
  },
});

const ttsSynthesizeSchema = z
  .object({
    text: z.string().trim().min(1).max(1200),
    voice: z.enum(['padmavathi', 'venkatesh']).default('padmavathi'),
    speed: z.number().min(0.7).max(1.4).default(1.0),
    sentenceSilence: z.number().min(0.0).max(1.0).default(0.35),
    rawMode: z.boolean().default(false),
  })
  .strict();

const previewNormSchema = z
  .object({
    text: z.string().trim().min(1).max(2000),
  })
  .strict();

const dictEntrySchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    category: z.enum([
      'constitutional',
      'laws',
      'schemes',
      'governance',
      'development',
      'places',
      'acronyms',
      'difficult_telugu',
      'custom',
    ]),
    pattern: z.string().trim().min(1).max(100),
    replacement: z.string().trim().max(160),
    caseSensitive: z.boolean().default(false),
    wholeWord: z.boolean().default(false),
    note: z.string().trim().max(160).optional(),
  })
  .strict();

const dictUpdateSchema = z
  .object({
    entries: z.array(dictEntrySchema).min(1).max(500),
  })
  .strict();

router.get('/tts/status', (_req, res) => {
  res.json({ success: true, data: getPiperTtsStatus() });
});

router.get('/tts/dictionary', (_req, res) => {
  const dict = loadPronunciationDictionary();
  const categories = [...new Set(dict.entries.map((e) => e.category))];
  res.json({
    success: true,
    data: {
      version: dict.version,
      editable: process.env.NODE_ENV !== 'production',
      totalEntries: dict.entries.length,
      categories,
      entries: dict.entries,
    },
  });
});

router.put('/tts/dictionary', validate({ body: dictUpdateSchema }), (req, res, next) => {
  try {
    const saved = savePronunciationDictionary({
      ...loadPronunciationDictionary(),
      entries: req.validated.body.entries,
    });
    res.json({
      success: true,
      data: {
        totalEntries: saved.entries.length,
        entries: saved.entries,
      },
    });
  } catch (err) {
    if (err?.status === 403) {
      return res.status(403).json({
        success: false,
        error: { code: err.code || 'FORBIDDEN', message: err.message },
      });
    }
    next(err);
  }
});

router.post('/tts/preview-normalization', validate({ body: previewNormSchema }), (req, res) => {
  const result = normalizeTeluguSpeechText(req.validated.body.text);
  res.json({ success: true, data: result });
});

router.post(
  '/tts/synthesize',
  ttsLimiter,
  validate({ body: ttsSynthesizeSchema }),
  async (req, res, next) => {
    try {
      const { text, voice, speed, sentenceSilence, rawMode } = req.validated.body;
      const result = await synthesizeTeluguSpeech({
        text,
        voice,
        speed,
        sentenceSilence,
        rawMode,
      });
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-TTS-Provider', 'piper_local_offline');
      res.setHeader('X-TTS-Voice', result.voice);
      res.setHeader('X-TTS-Sample-Rate', String(result.sampleRate));
      res.setHeader('X-TTS-Latency-Ms', String(result.latencyMs));
      res.setHeader('X-TTS-Consumes-Gemini-Quota', 'false');
      res.setHeader('X-TTS-Raw-Mode', String(result.rawMode));
      res.setHeader('X-TTS-Rules-Applied', String(result.rulesApplied));
      res.setHeader('X-TTS-Sentence-Silence', String(result.sentenceSilence));
      return res.status(200).send(result.buffer);
    } catch (err) {
      if (err?.status === 503 || err?.code === 'PIPER_UNAVAILABLE') {
        return res.status(503).json({
          success: false,
          error: {
            code: 'PIPER_UNAVAILABLE',
            message: 'Local offline Piper Telugu TTS runtime is not available on this host.',
          },
        });
      }
      if (err?.status === 429 || err?.code === 'TTS_BUSY') {
        return res.status(429).json({
          success: false,
          error: {
            code: 'TTS_BUSY',
            message: 'Speech synthesizer is busy. Please retry in a moment.',
          },
        });
      }
      if (err?.status === 504 || err?.code === 'TTS_TIMEOUT') {
        return res.status(504).json({
          success: false,
          error: { code: 'TTS_TIMEOUT', message: 'Speech synthesis timed out.' },
        });
      }
      if (err?.status === 400) {
        return res.status(400).json({
          success: false,
          error: { code: err.code || 'TTS_INVALID_INPUT', message: 'Invalid TTS input.' },
        });
      }
      return next(err);
    }
  }
);

router.get('/status', async (_req, res, next) => {
  try {
    const status = await getAiProviderStatusAsync();
    res.json({
      success: true,
      data: {
        ...status,
        ttsLocal: getPiperTtsStatus(),
        suggestedQuestions: SUGGESTED_QUERIES.slice(0, 6),
        voiceCommands: SAFE_VOICE_COMMANDS.map((c) => ({
          id: c.id,
          type: c.type,
          target: c.target,
          label: c.label,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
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
    const status = await getAiProviderStatusAsync();
    const skipLlm = Boolean(req.validated.body.skipLlm);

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

    // 6. Optional external Gemini generation (falls back cleanly to KB mode on skip/failure/quota)
    let answer = null;
    let activeMode = skipLlm ? 'kb_search_fallback' : 'kb_search_only';
    let fallbackReason = skipLlm ? 'requested_kb_fallback' : null;
    if (status.providerConfigured && !skipLlm) {
      try {
        answer = await generateGroundedAnswer({
          question: scrubbed,
          lang: responseLang,
          detectedLanguage: nlp.detectedLanguage,
          citations: items,
          history,
        });
        if (answer) {
          answer = sanitizeUnexpectedScriptChars(answer, responseLang).sanitized;
          activeMode = 'gemini_enabled';
        } else {
          activeMode = 'kb_search_fallback';
          fallbackReason = 'empty_provider_response';
        }
      } catch (err) {
        answer = null;
        activeMode = 'kb_search_fallback';
        fallbackReason =
          err?.message === 'DAILY_QUOTA_REACHED' ? 'daily_quota_reached' : 'provider_unavailable';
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
      const modeNote =
        activeMode === 'kb_search_fallback'
          ? isTe
            ? 'నాలెడ్జ్ బేస్ రిట్రీవల్ ఫాల్‌బ్యాక్ మోడ్'
            : 'KB retrieval fallback mode'
          : isTe
            ? 'నాలెడ్జ్ బేస్ మోడ్'
            : 'KB retrieval mode';
      answer = isTe
        ? `${contextPrefix}సలుగు 360° పబ్లిక్ సమాచారంలో ${items.length} సంబంధిత ఆధారాలు లభించాయి: ${topTitles}. క్రింది మూల ఆధారాలను పరిశీలించండి (${modeNote}).`
        : `${contextPrefix}I found ${items.length} matching public SALUGU 360° records: ${topTitles}. Please review the cited sources below (${modeNote}).`;
    }

    res.json({
      success: true,
      data: {
        mode: activeMode,
        fallbackReason,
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
