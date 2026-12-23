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
