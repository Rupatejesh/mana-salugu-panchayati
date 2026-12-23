import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeUnexpectedScriptChars } from './aiSafety.js';
import {
  dateToTelugu,
  decimalToTelugu,
  legalRefToTelugu,
  monthIndexFromName,
  namedMonthDateToTelugu,
  numberToTelugu,
  ordinalToTelugu,
  yearToTelugu,
} from './teluguNumbers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DICT_PATH = path.join(__dirname, 'pronunciationDictionary.json');

let cachedDict = null;
let cachedMtime = 0;

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function loadPronunciationDictionary() {
  try {
    const stat = fs.statSync(DICT_PATH);
    if (cachedDict && stat.mtimeMs === cachedMtime) {
      return cachedDict;
    }
    const raw = JSON.parse(fs.readFileSync(DICT_PATH, 'utf8'));
    cachedDict = {
      version: raw.version || '1.0.0',
      description: raw.description || '',
      entries: Array.isArray(raw.entries) ? raw.entries : [],
    };
    cachedMtime = stat.mtimeMs;
    return cachedDict;
  } catch {
    return { version: '1.0.0', description: '', entries: [] };
  }
}

export function savePronunciationDictionary(nextDict) {
  if (process.env.NODE_ENV === 'production') {
    const err = new Error('Editing pronunciation dictionary is disabled in production.');
    err.status = 403;
    err.code = 'DICT_EDIT_FORBIDDEN_PROD';
    throw err;
  }
  const payload = {
    version: String(nextDict.version || '1.0.0'),
    description:
      String(
        nextDict.description ||
          'Extensible Telugu pronunciation dictionary for SALUGU 360° offline Piper TTS.'
      ),
    entries: nextDict.entries,
  };
  const tmpPath = `${DICT_PATH}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, DICT_PATH);
  cachedDict = payload;
  cachedMtime = fs.statSync(DICT_PATH).mtimeMs;
  return payload;
}

const MEASUREMENT_RULES = [
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:km|కి\.మీ\.?)(?=\s|[.,!?;:]|$)/gi, '$1 కిలోమీటర్లు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:kg|కేజీ|కిలోలు)(?=\s|[.,!?;:]|$)/gi, '$1 కిలోగ్రాములు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:ml|ఎంఎల్)(?=\s|[.,!?;:]|$)/gi, '$1 మిల్లీలీటర్లు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:litres?|liters?|లీటర్లు|లీ\.)(?=\s|[.,!?;:]|$)/gi, '$1 లీటర్లు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:acres?|ఎకరాలు)(?=\s|[.,!?;:]|$)/gi, '$1 ఎకరాలు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:hectares?|ha|హెక్టార్లు)(?=\s|[.,!?;:]|$)/gi, '$1 హెక్టార్లు'],
  [/(\d[\d,]*(?:\.\d+)?)\s*(?:m|మీ\.?)(?=\s|[.,!?;:]|$)/gi, '$1 మీటర్లు'],
];

const TELUGU_MONTH_NAMES_RX =
  '(జనవరి|ఫిబ్రవరి|మార్చి|ఏప్రిల్|మే|జూన్|జూలై|ఆగస్టు|సెప్టెంబర్|అక్టోబర్|నవంబర్|డిసెంబర్)';

/**
 * Dedicated Telugu Speech Normalization Engine.
 * - ALWAYS returns a brand-new normalizedText; NEVER mutates original display text or legal citations.
 * - Logs exact rule changes so Voice Lab v5 can render an honest before/after inspection diff.
 */
export function normalizeTeluguSpeechText(rawText, options = {}) {
  const originalText = String(rawText ?? '');
  if (!originalText.trim()) {
    return {
      originalText,
      normalizedText: '',
      changes: [],
      stats: { originalChars: 0, normalizedChars: 0, rulesApplied: 0, strayScriptFixes: 0 },
    };
  }

  const dict = options.dictionary || loadPronunciationDictionary();
  const changes = [];
  const track = (rule, before, after) => {
    if (before !== after && changes.length < 120) {
      changes.push({ rule, before, after });
    }
  };

  let out = originalText;

  // 1. Clean unexpected cross-script Indic glitches (e.g., Bengali ন inside Telugu words)
  const scriptClean = sanitizeUnexpectedScriptChars(out, 'te');
  if (scriptClean.fixedCount > 0) {
    track('script_sanitizer', out.slice(0, 80), scriptClean.sanitized.slice(0, 80));
    out = scriptClean.sanitized;
  }

  // 2. Strip URLs, markdown syntax & normalize paragraph pauses
  out = out.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  out = out.replace(/https?:\/\/\S+/gi, ' ');
  out = out.replace(/[*_`#>~]+/g, ' ');
  out = out.replace(/\r?\n{2,}/g, '. ');
  out = out.replace(/\r?\n/g, ', ');
  out = out.replace(/[|·•]+/g, ', ');
  out = out.replace(/[—–]/g, ', ');
  out = out.replace(/\s+-\s+/g, ', ');
  out = out.replace(/[:;]+/g, ', ');

  // 3. Legal articles, sections, rules & schedules (MUST run before standalone numbers!)
  out = out.replace(
    /\b(?:Articles?|Art\.?)\s+(\d+[A-Za-z]?(?:\(\d+\))?(?:\([A-Za-z0-9]+\))?)/gi,
    (m, ref) => {
      const next = `ఆర్టికల్ ${legalRefToTelugu(ref)}`;
      track('legal_article', m, next);
      return next;
    }
  );
  out = out.replace(
    /(?:ఆర్టికల్|అధికరణం)\s+(\d+[A-Za-z]?(?:\(\d+\))?(?:\([A-Za-z0-9]+\))?)/g,
    (m, ref) => {
      const next = `ఆర్టికల్ ${legalRefToTelugu(ref)}`;
      track('legal_article_te', m, next);
      return next;
    }
  );
  out = out.replace(
    /\b(?:Sections?|Sec\.?)\s+(\d+[A-Za-z]?(?:\(\d+\))?(?:\([A-Za-z0-9]+\))?)/gi,
    (m, ref) => {
      const next = `సెక్షన్ ${legalRefToTelugu(ref)}`;
      track('legal_section', m, next);
      return next;
    }
  );
  out = out.replace(
    /సెక్షన్\s+(\d+[A-Za-z]?(?:\(\d+\))?(?:\([A-Za-z0-9]+\))?)/g,
    (m, ref) => {
      const next = `సెక్షన్ ${legalRefToTelugu(ref)}`;
      track('legal_section_te', m, next);
      return next;
    }
  );
  out = out.replace(/\bRules\s+(19\d{2}|20\d{2})\b/gi, (m, y) => {
    const next = `నిబంధనలు ${yearToTelugu(y)}`;
    track('legal_rules_year', m, next);
    return next;
  });
  out = out.replace(/\bRule\s+(\d{1,3}[A-Za-z]?(?:\(\d+\))?)/gi, (m, ref) => {
    const next = `నిబంధన ${legalRefToTelugu(ref)}`;
    track('legal_rule', m, next);
    return next;
  });

  // 4. Dates (ISO YYYY-MM-DD, DD-MM-YYYY / DD/MM/YYYY, named month EN & TE)
  out = out.replace(/\b(19\d{2}|20\d{2})-(\d{1,2})-(\d{1,2})\b/g, (m, y, mo, d) => {
    const next = dateToTelugu(d, mo, y);
    if (next) track('date_iso', m, next);
    return next || m;
  });
  out = out.replace(/\b(\d{1,2})[-/](\d{1,2})[-/](19\d{2}|20\d{2})\b/g, (m, d, mo, y) => {
    const next = dateToTelugu(d, mo, y);
    if (next) track('date_dmy', m, next);
    return next || m;
  });
  out = out.replace(
    /\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?),?\s+(19\d{2}|20\d{2})\b/gi,
    (m, d, moName, y) => {
      const next = namedMonthDateToTelugu(d, moName, y);
      if (next) track('date_named_en', m, next);
      return next || m;
    }
  );
  out = out.replace(
    new RegExp(`\\b(\\d{1,2})\\s+${TELUGU_MONTH_NAMES_RX},?\\s+(19\\d{2}|20\\d{2})\\b`, 'g'),
    (m, d, moTe, y) => {
      const next = `${numberToTelugu(d)} ${moTe} ${yearToTelugu(y)}`;
      track('date_named_te', m, next);
      return next;
    }
  );
  // Protect legal month refs if unmatched
  void monthIndexFromName;

  // 5. Currency (₹ / Rs. with optional lakh/crore suffix)
  out = out.replace(
    /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)\s*(కోట్లు|కోట్ల|కోటి|crores?|లక్షలు|లక్షల|లక్ష|lakhs?)?/gi,
    (m, rawNum, scale = '') => {
      const numWords = decimalToTelugu(rawNum).replace(/వందలు$/, 'వందల').replace(/వేలు$/, 'వేల');
      let scaleWord = '';
      if (/^(కో|crore)/i.test(scale)) scaleWord = ' కోట్ల';
      else if (/^(లక్ష|lakh)/i.test(scale)) scaleWord = ' లక్షల';
      const next = `${numWords}${scaleWord} రూపాయలు `;
      track('currency', m, next);
      return next;
    }
  );

  // 6. Percentages & 24x7
  out = out.replace(/(\d[\d,]*(?:\.\d+)?)\s*%/g, (m, rawNum) => {
    const next = `${decimalToTelugu(rawNum)} శాతం`;
    track('percentage', m, next);
    return next;
  });
  out = out.replace(/\b24\s*[x×]\s*7\b/gi, (m) => {
    const next = 'రోజుకు ఇరవై నాలుగు గంటలు, వారంలో ఏడు రోజులు';
    track('measurement_24x7', m, next);
    return next;
  });

  // 7. Measurements (convert unit then let numeric pass read the number cleanly)
  for (const [rx, replacement] of MEASUREMENT_RULES) {
    out = out.replace(rx, (m, n) => {
      const next = replacement.replace('$1', decimalToTelugu(n));
      track('measurement', m, next);
      return next;
    });
  }

  // 8. Extensible Pronunciation Dictionary (longest patterns first to prevent partial clobbering)
  const sortedEntries = [...(dict.entries || [])]
    .filter((e) => e && e.pattern && typeof e.replacement === 'string')
    .sort((a, b) => b.pattern.length - a.pattern.length);

  for (const entry of sortedEntries) {
    const isAsciiWord = /^[A-Za-z0-9]+$/.test(entry.pattern);
    const body = escapeRegex(entry.pattern);
    const patternStr = entry.wholeWord && isAsciiWord ? `\\b${body}\\b` : body;
    const flags = entry.caseSensitive ? 'g' : 'gi';
    try {
      const rx = new RegExp(patternStr, flags);
      out = out.replace(rx, (m) => {
        if (m !== entry.replacement) {
          track(`dict:${entry.id || entry.category}`, m, entry.replacement);
        }
        return entry.replacement;
      });
    } catch {
      // Skip malformed user pattern safely
    }
  }

  // 9. Telugu ordinals (1వ, 5వ, 18వ)
  out = out.replace(/\b(\d{1,3})వ\b/g, (m, n) => {
    const next = ordinalToTelugu(n);
    track('ordinal_te', m, next);
    return next;
  });
  out = out.replace(/(\d{1,3})వ(?=\s|[.,!?;:]|$)/g, (m, n) => {
    const next = ordinalToTelugu(n);
    track('ordinal_te', m, next);
    return next;
  });

  // 10. Standalone 4-digit years (1900–2099)
  out = out.replace(/\b(19\d{2}|20\d{2})\b/g, (m, y) => {
    const next = yearToTelugu(y);
    track('year', m, next);
    return next;
  });

  // 11. Remaining decimal & cardinal numbers (including comma-formatted Indian numbers)
  out = out.replace(/\b\d[\d,]*\.\d+\b/g, (m) => {
    const next = decimalToTelugu(m);
    track('decimal', m, next);
    return next;
  });
  out = out.replace(/\b\d[\d,]*\b/g, (m) => {
    const clean = m.replace(/,/g, '');
    if (clean.length > 9) {
      // Phone/ID numbers read digit-by-digit cleanly for clarity
      const next = clean
        .split('')
        .map((d) => numberToTelugu(d))
        .join(' ');
      track('digits', m, next);
      return next;
    }
    const next = numberToTelugu(clean);
    track('number', m, next);
    return next;
  });

  // 12. Clean pause & punctuation spacing for natural Piper cadence
  out = out
    .replace(/\s+,/g, ',')
    .replace(/,+/g, ',')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    originalText,
    normalizedText: out,
    changes,
    stats: {
      originalChars: originalText.length,
      normalizedChars: out.length,
      rulesApplied: changes.length,
      strayScriptFixes: scriptClean.fixedCount,
    },
  };
}
