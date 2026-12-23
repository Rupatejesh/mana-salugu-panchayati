import { matchSafeVoiceCommand } from './voiceCommands.js';

/**
 * Hybrid Bilingual NLP Engine for SALUGU AI SAHAYAKUDU (Phase 22).
 *
 * Handles:
 * - Telugu (Unicode), Indian English, Mixed Telugu-English (`te-en`), Romanized Telugu (`roman_te`)
 * - Unicode NFC normalization & common spelling variation expansion
 * - Intent classification & confidence estimation
 * - Entity extraction (Constitution articles, laws, emergency codes, crops, schemes, topics)
 * - Active-session conversational context (stateless client-sent history, ZERO DB retention!)
 * - Ambiguous-query clarification & respectful natural replies
 */

const ROMAN_TELUGU_LEXICON = [
  ['padhakalu', 'schemes'],
  ['padhakam', 'scheme'],
  ['pathakalu', 'schemes'],
  ['prabhutva', 'government'],
  ['firyadu', 'grievance'],
  ['phiryadu', 'grievance'],
  ['samasya', 'grievance problem'],
  ['samasyalu', 'grievance issues'],
  ['hakkulu', 'rights'],
  ['hakku', 'right'],
  ['girijana', 'tribal'],
  ['chattalu', 'laws'],
  ['chattam', 'law'],
  ['bhoomi', 'land 1/70'],
  ['rythu', 'farmer agriculture'],
  ['vyavasayam', 'agriculture farming'],
  ['vyavasaya', 'agriculture'],
  ['koffee', 'coffee'],
  ['miriyalu', 'pepper'],
  ['pasupu', 'turmeric'],
  ['vidya', 'education scholarship'],
  ['chaduvu', 'education'],
  ['udyogam', 'employment jobs'],
  ['arogyam', 'health sickle cell'],
  ['vaidyam', 'health medical'],
  ['mahilalu', 'women shg'],
  ['pillalu', 'child welfare'],
  ['abhivrudhi', 'development projects'],
  ['dabbu', 'finance transparency'],
  ['lekka', 'financial transparency'],
  ['mana ooru', 'salugu village'],
  ['ooru', 'village'],
  ['gramam', 'village'],
  ['gram sabha', 'gram sabha'],
  ['paata', 'anthem song'],
  ['geetham', 'anthem song'],
  ['samskruthi', 'culture heritage'],
  ['varasatvam', 'heritage'],
  ['utsavalu', 'festivals'],
  ['paryatakam', 'tourism'],
  ['chupinchu', 'show'],
  ['cheppu', 'explain'],
  ['ela', 'how'],
  ['ekkada', 'where'],
  ['epudu', 'when'],
  ['kavali', 'need'],
  ['namaskaram', 'hello'],
  ['dhanyavadalu', 'thank you'],
  ['sahayam', 'help'],
  ['kagitalu', 'documents'],
  ['arhata', 'eligibility'],
  ['darakhastu', 'apply'],
];

const ROMAN_MARKERS =
  /\b(mana|ooru|padhakalu|padhakam|prabhutva|firyadu|phiryadu|samasya|hakkulu|girijana|chattalu|chattam|bhoomi|rythu|vyavasayam|arogyam|vidya|mahilalu|pillalu|abhivrudhi|chupinchu|cheppu|namaskaram|dhanyavadalu|kavali|paata|geetham|darakhastu|kagitalu|arhata|naaku|teeskondi|marchu)\b/i;

const INTENT_RULES = [
  {
    intent: 'greeting',
    rx: /\b(hi|hello|hey|namaste|namaskaram|good\s+(morning|afternoon|evening))\b|నమస్కారం|హలో/i,
  },
  { intent: 'thanks', rx: /\b(thank\s*you|thanks|dhanyavadalu)\b|ధన్యవాదాలు|థాంక్స్/i },
  { intent: 'farewell', rx: /\b(bye|goodbye|see\s+you)\b|వీడ్కోలు|వెళ్తున్నా/i },
  {
    intent: 'emergency',
    rx: /\b(emergency|ambulance|police|fire|108|104|112|100|101|1098|181|15100)\b|అత్యవసర|అంబులెన్స్|పోలీసు/i,
  },
  {
    intent: 'rights_legal',
    rx: /\b(1\/70|pesa|fra|forest\s+rights?|fifth\s+schedule|article\s*\d+|rti|mgnrega|rte|sc\/?st|poa|constitution|legal\s+aid|tribal\s+rights?|land\s+transfer)\b|హక్కు|చట్టం|రాజ్యాంగం|పీసా|అటవీ|1\/70/i,
  },
  {
    intent: 'schemes',
    rx: /\b(schemes?|pm-?janman|scholarship|ration|pension|housing|ayushman|subsidy|eligibility|welfare|padhakalu)\b|పథకం|పథకాలు|స్కాలర్|రేషన్|పెన్షన్|అర్హత/i,
  },
  {
    intent: 'grievance_guide',
    rx: /\b(grievance|complaint|report\s+(an?\s+)?issue|broken\s+road|water\s+problem|track\s+ticket)\b|ఫిర్యాదు|సమస్య/i,
  },
  {
    intent: 'gram_sabha',
    rx: /\b(gram\s*sabha|meeting|resolution|gpdp|social\s+audit|sarpanch|secretary|panchayat\s+governance)\b|గ్రామ\s*సభ|సమావేశ|తీర్మానం|సర్పంచ్/i,
  },
  {
    intent: 'development_finance',
    rx: /\b(development|project|budget|expenditure|sanction|grant|finance|transparency|egramswaraj|auditonline|paise)\b|అభివృద్ధి|బడ్జెట్|ఖర్చు|పారదర్శకత|నిధులు/i,
  },
  {
    intent: 'education_youth',
    rx: /\b(education|school|hostel|emrs|ashram|upsc|appsc|ssc|exam|career|youth|python|mern|coding|ai|skill)\b|విద్య|పాఠశాల|హాస్టల్|ఉద్యోగ|యువత|పరీక్ష/i,
  },
  {
    intent: 'agriculture_livelihood',
    rx: /\b(coffee|pepper|turmeric|ginger|millet|agriculture|farming|crop|mfp|bamboo|honey|fpo|livelihood|organic)\b|వ్యవసాయం|కాఫీ|మిరియాలు|పసుపు|పంట|తేనె|వెదురు/i,
  },
  {
    intent: 'health_awareness',
    rx: /\b(health|sickle\s*cell|hbss|hbas|hbsc|malaria|nutrition|hospital|phc|doctor|vaccine|maternal)\b|ఆరోగ్యం|సికిల్|మలేరియా|ఆసుపత్రి|వైద్యం|పోషణ/i,
  },
  {
    intent: 'women_child',
    rx: /\b(women|shg|self\s*help|child|anganwadi|poshan|girl|maternity)\b|మహిళ|పిల్లల|అంగన్‌వాడీ/i,
  },
  {
    intent: 'heritage_culture',
    rx: /\b(heritage|culture|dhimsa|festival|dance|tourism|oral\s+history|eastern\s+ghats|araku|waterfall)\b|సంస్కృతి|వారసత్వం|ధింసా|ఉత్సవం|పర్యాటకం/i,
  },
  {
    intent: 'village_info',
    rx: /\b(salugu|ward|population|pincode|531024|paderu|itda|alluri|asr|district)\b|సలుగు|వార్డు|జనాభా|పాడేరు|అల్లూరి/i,
  },
];

const FOLLOWUP_PATTERN =
  /\b(more|tell\s+me\s+more|details|how\s+to\s+apply|documents?|eligibility|what\s+about\s+it|explain\s+again|next|who\s+to\s+contact)\b|(ఇంకా|మరిన్ని|వివరాలు|ఎలా\s*దరఖాస్తు|పత్రాలు|కాగితాలు|ఎవరిని\s*సంప్రదించాలి|దాని\s*గురించి)/i;

const AMBIGUOUS_PATTERN =
  /^(help|info|details|tell\s+me|what|how|sahayam|సహాయం|చెప్పు|వివరాలు|తెలపండి)[?.!\s]*$/i;

export function normalizeUnicodeInput(raw) {
  return String(raw || '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectLanguageDetailed(text) {
  const s = normalizeUnicodeInput(text);
  const hasTeluguScript = /[\u0C00-\u0C7F]/.test(s);
  const hasLatinWords = /[a-zA-Z]{2,}/.test(s);
  const hasRomanTelugu = !hasTeluguScript && ROMAN_MARKERS.test(s);

  if (hasTeluguScript && hasLatinWords) return { code: 'te-en', responseLang: 'te' };
  if (hasTeluguScript) return { code: 'te', responseLang: 'te' };
  if (hasRomanTelugu) return { code: 'roman_te', responseLang: 'te' };
  return { code: 'en', responseLang: 'en' };
}

export function expandRomanizedTelugu(text) {
  let out = normalizeUnicodeInput(text);
  const lower = out.toLowerCase();
  const extraTokens = [];

  for (const [roman, english] of ROMAN_TELUGU_LEXICON) {
    if (lower.includes(roman)) {
      extraTokens.push(english);
    }
  }
  return {
    normalized: out,
    searchQuery: extraTokens.length ? `${out} ${extraTokens.join(' ')}` : out,
    expandedTerms: extraTokens,
  };
}

export function extractEntities(text) {
  const entities = {
    articles: [],
    laws: [],
    emergencyCodes: [],
    crops: [],
    topics: [],
  };

  const articleMatches = [...text.matchAll(/\b(?:article|art\.?|ఆర్టికల్)\s*(\d{1,3}[A-Z]?)\b/gi)];
  entities.articles = [...new Set(articleMatches.map((m) => m[1].toUpperCase()))];

  const lawRx = /\b(1\/70|PESA|FRA|RTI|MGNREGA|RTE|SC\/ST|RFCTLARR|Fifth Schedule)\b/gi;
  entities.laws = [...new Set((text.match(lawRx) || []).map((x) => x.toUpperCase()))];

  const emgRx = /\b(112|108|104|100|101|1098|181|1930|15100)\b/g;
  entities.emergencyCodes = [...new Set(text.match(emgRx) || [])];

  const cropRx = /\b(coffee|pepper|turmeric|ginger|millets?|honey|bamboo)\b/gi;
  entities.crops = [...new Set((text.match(cropRx) || []).map((x) => x.toLowerCase()))];

  return entities;
}

export function classifyIntent(text) {
  const normalized = normalizeUnicodeInput(text);
  if (AMBIGUOUS_PATTERN.test(normalized)) {
    return { intent: 'clarification_needed', confidence: 0.9 };
  }

  for (const rule of INTENT_RULES) {
    if (rule.rx.test(normalized)) {
      return { intent: rule.intent, confidence: 0.85 };
    }
  }

  if (FOLLOWUP_PATTERN.test(normalized)) {
    return { intent: 'follow_up', confidence: 0.78 };
  }

  return { intent: 'knowledge_query', confidence: 0.5 };
}

/**
 * Resolves follow-up queries using stateless active-session history (up to 6 turns).
 */
export function resolveQueryWithContext(rawQuestion, history = []) {
  const { normalized, searchQuery, expandedTerms } = expandRomanizedTelugu(rawQuestion);
  const langInfo = detectLanguageDetailed(normalized);
  const command = matchSafeVoiceCommand(normalized);
  const intentInfo = classifyIntent(normalized);
  const entities = extractEntities(normalized);

  let effectiveSearchQuery = searchQuery;
  let usedContext = false;

  if (
    (intentInfo.intent === 'follow_up' || normalized.split(/\s+/).length <= 3) &&
    Array.isArray(history) &&
    history.length > 0
  ) {
    const lastUserTurns = history
      .filter((h) => h && h.role === 'user' && typeof h.text === 'string')
      .slice(-2)
      .map((h) => h.text.trim())
      .filter(Boolean);
    if (lastUserTurns.length > 0) {
      const prevExpanded = expandRomanizedTelugu(lastUserTurns[lastUserTurns.length - 1]);
      effectiveSearchQuery = `${prevExpanded.searchQuery} ${searchQuery}`.slice(0, 380);
      usedContext = true;
    }
  }

  return {
    normalized,
    detectedLanguage: langInfo.code,
    responseLang: langInfo.responseLang,
    intent: command ? 'voice_command' : intentInfo.intent,
    confidence: command ? 0.96 : intentInfo.confidence,
    entities,
    expandedTerms,
    command,
    effectiveSearchQuery,
    usedContext,
  };
}

export function buildConversationalReply(intent, lang) {
  const isTe = lang === 'te';
  switch (intent) {
    case 'greeting':
      return isTe
        ? 'నమస్కారం! నేను సలుగు AI సహాయకుడిని. మన గ్రామ పంచాయతీ పథకాలు, గిరిజన హక్కులు (1/70, PESA, FRA), గ్రామ సభ, వ్యవసాయం, ఆరోగ్యం, విద్య లేదా అత్యవసర నంబర్ల గురించి తెలుగు లేదా ఇంగ్లీష్‌లో అడగండి.'
        : 'Namaskaram! I am SALUGU AI SAHAYAKUDU. Ask me in Telugu, English, or mixed Telugu-English about village schemes, tribal rights (1/70, PESA, FRA), Gram Sabha, farming, health, education, or emergency helplines.';
    case 'thanks':
      return isTe
        ? 'మీకు ఎల్లప్పుడూ సహాయం చేయడం నా సంతోషం! మరో ప్రశ్న ఉంటే అడగండి — మన సలుగు, మన గౌరవం.'
        : 'You are most welcome! Ask anytime you need verified public information about Salugu. Every Home. Every Voice. Every Dream.';
    case 'farewell':
      return isTe
        ? 'శుభోదయం / వీడ్కోలు! అవసరం ఉన్నప్పుడల్లా సలుగు 360° లో మళ్లీ అడగండి.'
        : 'Take care! Come back to SALUGU 360° whenever you need information.';
    case 'clarification_needed':
      return isTe
        ? 'నేను ఖచ్చితంగా సహాయం చేయాలంటే కొంచెం స్పష్టంగా చెప్పగలరా? ఉదాహరణకు: "1/70 చట్టం గురించి చెప్పు", "ప్రభుత్వ పథకాలు చూపించు", "సికిల్ సెల్ అవగాహన", లేదా "గ్రామ సభ తెరువు".'
        : 'I would love to help! Could you tell me which topic you need — for example: "Tribal rights & 1/70", "Government schemes", "Coffee cultivation", "Sickle Cell awareness", or "Open Gram Sabha"?';
    default:
      return null;
  }
}
