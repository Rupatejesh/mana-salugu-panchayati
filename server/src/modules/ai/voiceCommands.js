/**
 * Safe Allowlisted Voice & Text Navigation Commands (Phase 22).
 *
 * SECURITY GUARANTEES:
 * - Strictly internal read/navigation paths or non-destructive UI controls only.
 * - Zero arbitrary JavaScript execution, external URLs, admin bypass, or DB mutations.
 * - Grievance action ONLY opens the form (AI drafting stays strictly separate from submission).
 */
export const SAFE_VOICE_COMMANDS = Object.freeze([
  {
    id: 'nav_home',
    type: 'navigate',
    target: '/',
    label: { en: 'Homepage', te: 'హోమ్ పేజీ' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(home|homepage|start|main\s+page)\b/i,
      /(హోమ్|మొదటి పేజీ).*(తెరువు|చూపించు|వెళ్లు)/,
      /\b(home\s*(ki|page)|inti\s+page)\b/i,
    ],
  },
  {
    id: 'nav_gram_sabha',
    type: 'navigate',
    target: '/gram-sabha',
    label: { en: 'Gram Sabha Centre', te: 'గ్రామ సభ కేంద్రం' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?gram\s*sabha\b/i,
      /(గ్రామ\s*సభ).*(తెరువు|చూపించు|వెళ్లు)/,
      /\bgram\s*sabha\s*(chupinchu|open|ki\s+vellu)\b/i,
    ],
  },
  {
    id: 'nav_map',
    type: 'navigate',
    target: '/map',
    label: { en: 'Village GIS Map', te: 'గ్రామ మ్యాప్' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+|our\s+)?(village\s+)?(gis\s+)?map\b/i,
      /(మ్యాప్|భౌగోళిక\s*పటం).*(చూపించు|తెరువు|వెళ్లు)/,
      /\b(mana\s+)?(gramam?|ooru|village)\s+map\s*(chupinchu|open)?\b/i,
    ],
  },
  {
    id: 'nav_schemes',
    type: 'navigate',
    target: '/schemes',
    label: { en: 'Government Schemes', te: 'ప్రభుత్వ పథకాలు' },
    patterns: [
      /\b(open|go\s+to|show)\s+(me\s+)?(the\s+)?(government\s+|govt\s+)?schemes?\b/i,
      /(ప్రభుత్వ\s*)?(పథకాలు|పథకం).*(చూపించు|తెరువు|వెళ్లు)/,
      /\b(naaku\s+)?(govt|prabhutva)?\s*padhakalu\s*(chupinchu|open)?\b/i,
    ],
  },
  {
    id: 'nav_rights',
    type: 'navigate',
    target: '/rights',
    label: { en: 'Tribal Rights & 1/70', te: 'గిరిజన హక్కులు & 1/70' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(tribal\s+)?rights\b/i,
      /(గిరిజన\s*)?(హక్కులు|చట్టాలు).*(చూపించు|తెరువు|వెళ్లు)/,
      /\b(girijana\s+)?hakkulu\s*(chupinchu|open)?\b/i,
    ],
  },
  {
    id: 'nav_community_media',
    type: 'navigate',
    target: '/community-media',
    label: { en: 'Community Media', te: 'కమ్యూనిటీ మీడియా' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(community\s+media|village\s+photos|gallery)\b/i,
      /(కమ్యూనిటీ\s*మీడియా|గ్రామ\s*మీడియా|ఫోటోలు).*(చూపించు|తెరువు|వెళ్లు)/,
      /\b(community\s+media|photos)\s*(chupinchu|open)\b/i,
    ],
  },
  {
    id: 'nav_grievances',
    type: 'navigate',
    target: '/grievances',
    label: { en: 'Grievance Submission', te: 'ఫిర్యాదు నమోదు' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(grievance|complaint|report\s+issue)(\s+submission|\s+form|\s+page)?\b/i,
      /(ఫిర్యాదు|సమస్య\s*నమోదు).*(తెరువు|చూపించు|వెళ్లు)/,
      /\b(firyadu|complaint)\s*(open|page|chupinchu)\b/i,
    ],
  },
  {
    id: 'nav_development',
    type: 'navigate',
    target: '/development',
    label: { en: 'Development & Transparency', te: 'అభివృద్ధి & పారదర్శకత' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(development|transparency|projects|finances?)\b/i,
      /(అభివృద్ధి|పారదర్శకత).*(చూపించు|తెరువు|వెళ్లు)/,
    ],
  },
  {
    id: 'nav_connect',
    type: 'navigate',
    target: '/connect',
    label: { en: 'Salugu Connect', te: 'సలుగు కనెక్ట్' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?(salugu\s+)?connect\b/i,
      /(సలుగు\s*కనెక్ట్|వీడియో\s*కాల్).*(తెరువు|చూపించు|వెళ్లు)/,
    ],
  },
  {
    id: 'nav_emergency',
    type: 'navigate',
    target: '/emergency',
    label: { en: 'Emergency Helplines', te: 'అత్యవసర నంబర్లు' },
    patterns: [
      /\b(open|go\s+to|show)\s+(the\s+)?emergency(\s+contacts|\s+numbers|\s+helplines)?\b/i,
      /(అత్యవసర).*(చూపించు|తెరువు|నంబర్లు)/,
    ],
  },
  {
    id: 'lang_te',
    type: 'language',
    target: 'te',
    label: { en: 'Switch to Telugu', te: 'తెలుగులోకి మార్చు' },
    patterns: [
      /\b(switch|change)\s+to\s+telugu\b/i,
      /(తెలుగులోకి|తెలుగు)\s*(మార్చు|పెట్టు)/,
      /\btelugu\s*lo(ki)?\s*(marchu|pettu)\b/i,
    ],
  },
  {
    id: 'lang_en',
    type: 'language',
    target: 'en',
    label: { en: 'Switch to English', te: 'ఇంగ్లీష్‌లోకి మార్చు' },
    patterns: [
      /\b(switch|change)\s+to\s+english\b/i,
      /(ఇంగ్లీష్‌లోకి|ఆంగ్లంలోకి|ఇంగ్లీష్)\s*(మార్చు|పెట్టు)/,
      /\benglish\s*lo(ki)?\s*(marchu|pettu)\b/i,
    ],
  },
  {
    id: 'anthem_play',
    type: 'anthem',
    target: 'play',
    label: { en: 'Open Mana Salugu Anthem', te: 'మన సలుగు గీతం' },
    patterns: [
      /\bplay\s+(the\s+)?(mana\s+)?(salugu\s+)?(anthem|song|music)\b/i,
      /(మన\s*సలుగు\s*)?(పాట|గీతం).*(ప్లే|పెట్టు|వినిపించు)/,
      /\b(mana\s+)?(salugu\s+)?(paata|song)\s*(play\s*cheyy?i?|pettu)\b/i,
    ],
  },
  {
    id: 'anthem_stop',
    type: 'anthem',
    target: 'stop',
    label: { en: 'Stop Music', te: 'సంగీతం ఆపు' },
    patterns: [
      /\b(stop|pause)\s+(the\s+)?(anthem|song|music)\b/i,
      /(పాట|గీతం|సంగీతం).*(ఆపు|నిలిపివేయి)/,
      /\b(paata|music)\s*(aapu|stop)\b/i,
    ],
  },
]);

export function matchSafeVoiceCommand(normalizedText) {
  const input = String(normalizedText || '').trim();
  if (!input) return null;
  for (const cmd of SAFE_VOICE_COMMANDS) {
    if (cmd.patterns.some((rx) => rx.test(input))) {
      return {
        id: cmd.id,
        type: cmd.type,
        target: cmd.target,
        label: cmd.label,
        requiresConfirmation: false,
      };
    }
  }
  return null;
}

export function isAllowedInternalRoute(route) {
  return SAFE_VOICE_COMMANDS.some((c) => c.type === 'navigate' && c.target === route);
}
