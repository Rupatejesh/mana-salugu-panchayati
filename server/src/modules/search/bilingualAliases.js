/**
 * Safe Bilingual Unicode Normalization & Keyword Alias Engine (Phase 16).
 * - Escapes every regex metacharacter to prevent ReDoS & regex injection.
 * - Maps Telugu, English, and common transliteration synonyms safely.
 */
const BILINGUAL_ALIAS_GROUPS = [
  ['pesa', 'పెసా', 'gram sabha', 'గ్రామ సభ', 'gramsabha'],
  ['1/70', 'ltr', 'land', 'land transfer', 'భూమి', 'భూ సంరక్షణ', '1970', '1959'],
  ['fra', 'forest', 'forest rights', 'అటవీ', 'అటవీ హక్కులు', 'పట్టా'],
  ['fifth schedule', '5th schedule', '244', '5వ షెడ్యూల్', 'షెడ్యూల్డ్ ప్రాంతం'],
  ['rti', 'information', 'సమాచార హక్కు'],
  ['mgnrega', 'nrega', 'ఉపాధి హామీ', 'పని'],
  ['scholarship', 'jnanabhumi', 'nsp', 'స్కాలర్‌షిప్', 'విద్య', 'hostel', 'హాస్టల్', 'emrs'],
  ['sickle', 'sickle cell', 'hbss', 'hbsc', 'సికిల్ సెల్', 'అనీమియా', 'health', 'ఆరోగ్యం'],
  ['coffee', 'pepper', 'కాఫీ', 'మిరియాలు', 'millets', 'చిరుధాన్యాలు', 'agriculture', 'వ్యవసాయం'],
  ['dhimsa', 'ధింసా', 'dance', 'నృత్యం', 'heritage', 'వారసత్వం', 'culture', 'సంస్కృతి'],
  ['tourism', 'పర్యాటకం', 'etiquette', 'మర్యాద'],
  ['scheme', 'schemes', 'పథకం', 'పథకాలు', 'pm-janman', 'pension', 'పెన్షన్'],
  ['meeseva', 'మీసేవ', 'certificate', 'ధృవపత్రం', 'ration', 'రేషన్'],
  ['women', 'మహిళ', 'shg', '181'],
  ['child', 'బాలల', '1098', 'anganwadi', 'అంగన్‌వాడీ'],
  ['legal aid', 'ఉచిత న్యాయ', '15100', 'nalsa'],
];

export function normalizeQuery(raw) {
  return String(raw || '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function expandSearchTerms(normalizedQuery) {
  const lower = normalizedQuery.toLowerCase();
  const terms = new Set([lower]);
  for (const token of lower.split(' ')) {
    if (token.length >= 2) terms.add(token);
  }
  for (const group of BILINGUAL_ALIAS_GROUPS) {
    if (
      group.some((alias) => lower.includes(alias) || (alias.includes(lower) && lower.length >= 3))
    ) {
      for (const alias of group) terms.add(alias);
    }
  }
  return Array.from(terms).slice(0, 12);
}

export function scoreTextMatch(
  titleEn = '',
  titleTe = '',
  summaryEn = '',
  summaryTe = '',
  terms = [],
  fullQuery = ''
) {
  const qLower = fullQuery.toLowerCase();
  const tEn = titleEn.toLowerCase();
  const tTe = titleTe.toLowerCase();
  const sEn = summaryEn.toLowerCase();
  const sTe = summaryTe.toLowerCase();

  let score = 0;
  if (tEn === qLower || tTe === qLower) score += 100;
  else if (tEn.includes(qLower) || tTe.includes(qLower)) score += 60;
  if (sEn.includes(qLower) || sTe.includes(qLower)) score += 25;

  for (const term of terms) {
    if (tEn.includes(term) || tTe.includes(term)) score += 15;
    if (sEn.includes(term) || sTe.includes(term)) score += 6;
  }
  return score;
}

export const SUGGESTED_QUERIES = [
  { en: '1/70 Land Protection', te: '1/70 భూ సంరక్షణ' },
  { en: 'PESA & Gram Sabha', te: 'పెసా & గ్రామ సభ' },
  { en: 'Sickle Cell Awareness', te: 'సికిల్ సెల్ అవగాహన' },
  { en: 'ST Scholarships', te: 'ST స్కాలర్‌షిప్‌లు' },
  { en: 'Coffee Cultivation', te: 'కాఫీ సాగు' },
  { en: 'Dhimsa Heritage', te: 'ధింసా వారసత్వం' },
  { en: 'MeeSeva Services', te: 'మీసేవ సేవలు' },
  { en: 'Responsible Tourism', te: 'బాధ్యతాయుత పర్యాటకం' },
];
