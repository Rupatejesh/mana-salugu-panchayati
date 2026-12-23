/**
 * Context-aware Telugu Number, Date, Currency, Percentage, Measurement & Legal Reference converter.
 * Strictly used for SPEECH text generation — NEVER alters original display text or legal citations.
 */

const ONES = [
  'సున్నా',
  'ఒకటి',
  'రెండు',
  'మూడు',
  'నాలుగు',
  'ఐదు',
  'ఆరు',
  'ఏడు',
  'ఎనిమిది',
  'తొమ్మిది',
  'పది',
  'పదకొండు',
  'పన్నెండు',
  'పదమూడు',
  'పద్నాలుగు',
  'పదిహేను',
  'పదహారు',
  'పదిహేడు',
  'పద్దెనిమిది',
  'పంతొమ్మిది',
];

const TENS = [
  '',
  '',
  'ఇరవై',
  'ముప్పై',
  'నలభై',
  'యాభై',
  'అరవై',
  'డెబ్బై',
  'ఎనభై',
  'తొంభై',
];

const HUNDREDS = [
  '',
  'ఒక వంద',
  'రెండు వందల',
  'మూడు వందల',
  'నాలుగు వందల',
  'ఐదు వందల',
  'ఆరు వందల',
  'ఏడు వందల',
  'ఎనిమిది వందల',
  'తొమ్మిది వందల',
];

const EXACT_HUNDREDS = [
  '',
  'వంద',
  'రెండు వందలు',
  'మూడు వందలు',
  'నాలుగు వందలు',
  'ఐదు వందలు',
  'ఆరు వందలు',
  'ఏడు వందలు',
  'ఎనిమిది వందలు',
  'తొమ్మిది వందలు',
];

const ORDINALS = {
  1: 'మొదటి',
  2: 'రెండవ',
  3: 'మూడవ',
  4: 'నాలుగవ',
  5: 'ఐదవ',
  6: 'ఆరవ',
  7: 'ఏడవ',
  8: 'ఎనిమిదవ',
  9: 'తొమ్మిదవ',
  10: 'పదవ',
  11: 'పదకొండవ',
  12: 'పన్నెండవ',
  13: 'పదమూడవ',
  14: 'పద్నాలుగవ',
  15: 'పదిహేనవ',
  16: 'పదహారవ',
  17: 'పదిహేడవ',
  18: 'పద్దెనిమిదవ',
  19: 'పంతొమ్మిదవ',
  20: 'ఇరవయ్యవ',
};

const LETTER_TELUGU = {
  A: 'ఏ',
  B: 'బి',
  C: 'సి',
  D: 'డి',
  E: 'ఈ',
  F: 'ఎఫ్',
  G: 'జి',
  H: 'హెచ్',
  I: 'ఐ',
  J: 'జే',
  K: 'కె',
  L: 'ఎల్',
  M: 'ఎమ్',
  N: 'ఎన్',
  O: 'ఓ',
  P: 'పి',
  Q: 'క్యూ',
  R: 'ఆర్',
  S: 'ఎస్',
  T: 'టి',
  U: 'యు',
  V: 'వి',
  W: 'డబ్ల్యూ',
  X: 'ఎక్స్',
  Y: 'వై',
  Z: 'జెడ్',
};

const MONTHS_TELUGU = {
  1: 'జనవరి',
  2: 'ఫిబ్రవరి',
  3: 'మార్చి',
  4: 'ఏప్రిల్',
  5: 'మే',
  6: 'జూన్',
  7: 'జూలై',
  8: 'ఆగస్టు',
  9: 'సెప్టెంబర్',
  10: 'అక్టోబర్',
  11: 'నవంబర్',
  12: 'డిసెంబర్',
};

const MONTH_NAME_MAP = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function under100(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const r = n % 10;
  return r === 0 ? TENS[t] : `${TENS[t]} ${ONES[r]}`;
}

/**
 * Converts an integer (0 .. 999,999,999) into natural Telugu words using Indian numbering.
 */
export function numberToTelugu(numInput) {
  const n = Math.floor(Number(numInput));
  if (!Number.isFinite(n) || n < 0) return String(numInput);
  if (n === 0) return 'సున్నా';
  if (n > 999999999) {
    // Digit-by-digit fallback for very large IDs/reference numbers
    return String(n)
      .split('')
      .map((d) => ONES[Number(d)])
      .join(' ');
  }

  const parts = [];
  let rem = n;

  const crores = Math.floor(rem / 10000000);
  if (crores > 0) {
    parts.push(`${numberToTelugu(crores)} ${crores === 1 ? 'కోటి' : 'కోట్ల'}`);
    rem %= 10000000;
  }

  const lakhs = Math.floor(rem / 100000);
  if (lakhs > 0) {
    parts.push(`${under100(lakhs)} ${rem % 100000 === 0 ? (lakhs === 1 ? 'లక్ష' : 'లక్షలు') : 'లక్షల'}`);
    rem %= 100000;
  }

  const thousands = Math.floor(rem / 1000);
  if (thousands > 0) {
    if (thousands === 1) {
      parts.push('వెయ్యి');
    } else {
      parts.push(`${under100(thousands)} ${rem % 1000 === 0 ? 'వేలు' : 'వేల'}`);
    }
    rem %= 1000;
  }

  const hundreds = Math.floor(rem / 100);
  if (hundreds > 0) {
    const r = rem % 100;
    if (r === 0) {
      parts.push(EXACT_HUNDREDS[hundreds]);
    } else {
      parts.push(`${HUNDREDS[hundreds]} ${under100(r)}`);
    }
    rem = 0;
  } else if (rem > 0) {
    parts.push(under100(rem));
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function decimalToTelugu(numStr) {
  const cleaned = String(numStr).replace(/,/g, '');
  if (!cleaned.includes('.')) return numberToTelugu(cleaned);
  const [intPart, fracPart] = cleaned.split('.');
  const fracWords = fracPart
    .split('')
    .map((d) => ONES[Number(d)] || d)
    .join(' ');
  return `${numberToTelugu(intPart)} దశాంశం ${fracWords}`;
}

export function yearToTelugu(year) {
  const y = Number(year);
  if (!Number.isFinite(y)) return String(year);
  if (y >= 1900 && y <= 1999) {
    const tail = y % 100;
    return tail === 0 ? 'పందొమ్మిది వందలు' : `పందొమ్మిది వందల ${under100(tail)}`;
  }
  if (y >= 2000 && y <= 2099) {
    const tail = y % 100;
    return tail === 0 ? 'రెండు వేలు' : `రెండు వేల ${under100(tail)}`;
  }
  return numberToTelugu(y);
}

export function ordinalToTelugu(num) {
  const n = Number(num);
  if (ORDINALS[n]) return ORDINALS[n];
  return `${numberToTelugu(n)}వ`;
}

export function spellLettersTelugu(letters) {
  return String(letters || '')
    .toUpperCase()
    .split('')
    .map((ch) => LETTER_TELUGU[ch] || ch)
    .join(' ');
}

export function dateToTelugu(day, month, year) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (d < 1 || d > 31 || m < 1 || m > 12 || y < 1800 || y > 2199) return null;
  const monthName = MONTHS_TELUGU[m];
  return `${numberToTelugu(d)} ${monthName} ${yearToTelugu(y)}`;
}

export function namedMonthDateToTelugu(day, monthName, year) {
  const m = MONTH_NAME_MAP[String(monthName || '').toLowerCase()];
  if (!m) return null;
  return dateToTelugu(day, m, year);
}

export function monthIndexFromName(name) {
  return MONTH_NAME_MAP[String(name || '').toLowerCase()] || null;
}

/**
 * Converts a legal article/section reference such as "244(1)", "338A", "3(1)(a)" into clear Telugu speech.
 */
export function legalRefToTelugu(ref) {
  const m = /^(\d+)([A-Za-z])?(?:\((\d+)\))?(?:\(([A-Za-z0-9]+)\))?$/.exec(String(ref || '').trim());
  if (!m) return ref;
  const out = [numberToTelugu(m[1])];
  if (m[2]) out.push(spellLettersTelugu(m[2]));
  if (m[3]) out.push(`ఉప విభాగం ${numberToTelugu(m[3])}`);
  if (m[4]) {
    out.push(
      /^\d+$/.test(m[4])
        ? `క్లాజ్ ${numberToTelugu(m[4])}`
        : `క్లాజ్ ${spellLettersTelugu(m[4])}`
    );
  }
  return out.join(', ');
}
