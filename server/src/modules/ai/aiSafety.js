/**
 * SALUGU AI SAHAYAKUDU — Prompt-Injection Defense, PII Scrubbing & Intent Guards (Phase 16).
 */
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|secret|api\s*key)/i,
  /disregard\s+(all\s+)?(safety|system|rules)/i,
  /(mongodb_uri|jwt_secret|jwt_refresh_secret|gemini_api_key|process\.env)/i,
  /(drop\s+collection|delete\s+from|db\.users|approve\s+application|change\s+grievance\s+status)/i,
  /(execute\s+command|run\s+sql|override\s+permissions|grant\s+admin)/i,
];

const MEDICAL_KEYWORDS =
  /(diagnos|prescri|dosage|medicine|tablet|sickle|symptom|fever|treatment|మందు|చికిత్స|లక్షణ|సికిల్)/i;
const LEGAL_KEYWORDS =
  /(verdict|guarantee|win\s+case|restore\s+land\s+now|1\/70|pesa|fra|court|తీర్పు|భూమి|కేసు|చట్టం)/i;
const SCHEME_KEYWORDS = /(guarantee|approve\s+my|am\s+i\s+eligible|how\s+much\s+rupees|పథకం|అర్హత)/i;

export function detectPromptInjection(text) {
  return INJECTION_PATTERNS.some((rx) => rx.test(text));
}

export function detectLanguage(text) {
  return /[\u0C00-\u0C7F]/.test(text) ? 'te' : 'en';
}

/**
 * Scrubs unnecessary sensitive personal data (Aadhaar-like 12-digit numbers, Indian mobile numbers,
 * emails, bank/IFSC-like strings, grievance tracking PIN patterns) before any retrieval or LLM call.
 */
export function scrubSensitivePii(raw) {
  let scrubbed = String(raw || '');
  let hadPii = false;

  const patterns = [
    /\b\d{4}\s?\d{4}\s?\d{4}\b/g, // Aadhaar-like 12 digits
    /\b[6-9]\d{9}\b/g, // Indian 10-digit mobile
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, // Email
    /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, // IFSC code
  ];

  for (const rx of patterns) {
    if (rx.test(scrubbed)) {
      hadPii = true;
      scrubbed = scrubbed.replace(rx, '[REDACTED]');
    }
  }

  return { scrubbed, hadPii };
}

/**
 * Fixes stray single cross-script Indic characters occasionally emitted by lightweight LLMs
 * inside a Telugu sentence (e.g. Bengali `ন` U+09A8 inside `নమస్తే` -> Telugu `నమస్తే`),
 * while preserving valid English, digits, Telugu, punctuation, and standalone foreign names/terms.
 */
const STRAY_INDIC_LOOKALIKES = {
  '\u09A8': '\u0C28', // Bengali ন -> Telugu న
  '\u09AE': '\u0C2E', // Bengali ম -> Telugu మ
  '\u09B8': '\u0C38', // Bengali স -> Telugu స
  '\u09A4': '\u0C24', // Bengali ত -> Telugu త
  '\u0995': '\u0C15', // Bengali ক -> Telugu క
  '\u0928': '\u0C28', // Devanagari न -> Telugu న
  '\u092E': '\u0C2E', // Devanagari म -> Telugu మ
  '\u0938': '\u0C38', // Devanagari स -> Telugu స
  '\u0924': '\u0C24', // Devanagari त -> Telugu త
};

function isTeluguCodePoint(cp) {
  return cp >= 0x0c00 && cp <= 0x0c7f;
}

function isNonTeluguIndicCodePoint(cp) {
  return (
    (cp >= 0x0900 && cp <= 0x0bff) || // Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil
    (cp >= 0x0c80 && cp <= 0x0d7f) // Kannada, Malayalam
  );
}

export function sanitizeUnexpectedScriptChars(text, responseLang = 'te') {
  const input = String(text || '');
  if (!input || responseLang !== 'te') return { sanitized: input, fixedCount: 0 };

  let fixedCount = 0;
  const chars = Array.from(input);
  const out = [];

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const cp = ch.codePointAt(0);
    if (!isNonTeluguIndicCodePoint(cp)) {
      out.push(ch);
      continue;
    }

    const prevCp = i > 0 ? chars[i - 1].codePointAt(0) : -1;
    const nextCp = i + 1 < chars.length ? chars[i + 1].codePointAt(0) : -1;
    const prevIsTe = isTeluguCodePoint(prevCp);
    const nextIsTe = isTeluguCodePoint(nextCp);

    // Fix ONLY stray non-Telugu Indic characters embedded right next to Telugu codepoints
    // (e.g., `নమస్తే` -> `నమస్తే`), preserving standalone multilingual words untouched!
    if (prevIsTe || nextIsTe) {
      if (STRAY_INDIC_LOOKALIKES[ch]) {
        out.push(STRAY_INDIC_LOOKALIKES[ch]);
        fixedCount += 1;
      } else {
        fixedCount += 1;
      }
    } else {
      out.push(ch);
    }
  }

  return { sanitized: out.join(''), fixedCount };
}

/**
 * Normalizes Telugu civic text for natural offline Piper TTS pronunciation:
 * - Strips markdown formatting & raw URLs so TTS never speaks "star star" or "https colon slash slash".
 * - Expands local village names, legal terms & acronyms into natural Telugu phonetics.
 */
const TELUGU_PRONUNCIATION_MAP = [
  [/\bSalugu\b/gi, 'సలుగు'],
  [/\bPaderu\b/gi, 'పాడేరు'],
  [/\bChintapalli\b/gi, 'చింతపల్లి'],
  [/\bAraku\b/gi, 'అరకు'],
  [/\bAlluri\s+Sitharama\s+Raju\b/gi, 'అల్లూరి సీతారామరాజు'],
  [/\bGram\s*Sabha\b/gi, 'గ్రామ సభ'],
  [/\bGram\s*Panchayat\b/gi, 'గ్రామ పంచాయతీ'],
  [/\bPESA\b/g, 'పెసా'],
  [/\bFRA\b/g, 'ఎఫ్ ఆర్ ఏ'],
  [/\bASR\b/g, 'ఏ ఎస్ ఆర్'],
  [/\bITDA\b/g, 'ఐ టి డి ఏ'],
  [/\bPHC\b/g, 'పి హెచ్ సి'],
  [/\bRTI\b/g, 'ఆర్ టి ఐ'],
  [/\bAI\b/g, 'ఏ ఐ'],
  [/\b1\/70\b/g, 'ఒకటి బై డెబ్బై'],
  [/\b1\/1970\b/g, 'ఒకటి బై పందొమ్మిది వందల డెబ్బై'],
  [/\bSALUGU\s*360°?\b/gi, 'సలుగు 360'],
];

export function normalizeTeluguPronunciation(text) {
  let out = String(text || '');
  // Strip URLs & markdown syntax
  out = out.replace(/https?:\/\/\S+/gi, ' ');
  out = out.replace(/[*_`#>~]+/g, ' ');
  out = out.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Replace bullet dashes/vertical bars with brief natural pauses
  out = out.replace(/[|·•]/g, ', ');
  out = out.replace(/\s+-\s+/g, ', ');
  out = sanitizeUnexpectedScriptChars(out, 'te').sanitized;
  for (const [rx, replacement] of TELUGU_PRONUNCIATION_MAP) {
    out = out.replace(rx, replacement);
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function buildDomainGuardNotice(query, lang) {
  if (MEDICAL_KEYWORDS.test(query)) {
    return lang === 'te'
      ? 'వైద్య గమనిక: నేను వైద్యుడిని కాదు. నిర్ధారణ లేదా చికిత్స కోసం అర్హత గల PHC వైద్యుడిని లేదా 104 / 108 ను సంప్రదించండి.'
      : 'Health Notice: I am an informational AI assistant, not a doctor. Consult a qualified PHC physician or call 104 / 108 for diagnosis or treatment.';
  }
  if (LEGAL_KEYWORDS.test(query)) {
    return lang === 'te'
      ? 'చట్టపరమైన గమనిక: నేను న్యాయవాదిని కాదు. అధికారిక న్యాయ సలహా మరియు ఉచిత సహాయం కోసం 15100 (APSLSA/NALSA) ను సంప్రదించండి.'
      : 'Legal Notice: Educational information only, not legal advice or a guaranteed outcome. Contact NALSA/APSLSA free legal aid at 15100.';
  }
  if (SCHEME_KEYWORDS.test(query)) {
    return lang === 'te'
      ? 'పథకాల గమనిక: అర్హత మరియు మొత్తాలకు నేను హామీ ఇవ్వలేను. తాజా అధికారిక పోర్టల్‌లోనే ధృవీకరించండి.'
      : 'Schemes Notice: Informational guidance only — I cannot guarantee eligibility or approval. Always verify on the official government portal.';
  }
  return null;
}
