/**
 * Bilingual Educational Funding Sources & Public Finance Awareness (Phase 12).
 * NEVER claims Salugu GP actually received a specific grant amount without verified official records.
 */
export const FUNDING_SOURCE_GUIDES = [
  {
    code: 'OSR',
    name: { en: 'Gram Panchayat Own-Source Revenue (OSR)', te: 'గ్రామ పంచాయతీ స్వంత ఆదాయం (OSR)' },
    desc: {
      en: 'Local taxes, fees, rents, and statutory non-tax revenues collected by the Gram Panchayat as authorized by state Panchayati Raj rules.',
      te: 'రాష్ట్ర పంచాయతీ రాజ్ నిబంధనల ప్రకారం గ్రామ పంచాయతీ వసూలు చేసే స్థానిక పన్నులు మరియు రుసుములు.',
    },
    officialUrl: 'https://egramswaraj.gov.in',
    portalLabel: 'eGramSwaraj',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'CFC',
    name: { en: 'Central Finance Commission Grants', te: 'కేంద్ర ఆర్థిక సంఘం నిధులు' },
    desc: {
      en: 'Tied and Untied grants recommended by the Finance Commission of India for basic services such as sanitation, drinking water, and civic infrastructure.',
      te: 'పారిశుధ్యం, తాగునీరు మరియు ప్రాథమిక పౌర వసతుల కోసం కేంద్ర ఆర్థిక సంఘం సిఫార్సు చేసే టైడ్ మరియు అన్‌టైడ్ నిధులు.',
    },
    officialUrl: 'https://fincomindia.nic.in',
    portalLabel: 'Finance Commission of India',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'SFC',
    name: { en: 'State Finance Commission Grants', te: 'రాష్ట్ర ఆర్థిక సంఘం నిధులు' },
    desc: {
      en: 'State devolution grants recommended to strengthen Gram Panchayat functions and local service delivery.',
      te: 'గ్రామ పంచాయతీ సేవలను బలోపేతం చేసేందుకు రాష్ట్ర ఆర్థిక సంఘం ద్వారా అందే నిధులు.',
    },
    officialUrl: 'https://panchayat.gov.in',
    portalLabel: 'Ministry of Panchayati Raj',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'MGNREGA',
    name: { en: 'MGNREGA Wage & Material Works', te: 'MGNREGA వేతన & సామగ్రి పనులు' },
    desc: {
      en: 'Rural employment works creating durable community assets (roads, water conservation, land development) subject to Gram Sabha & Social Audit.',
      te: 'రోడ్లు, జల సంరక్షణ మరియు ఉపాధి పనుల కోసం MGNREGA నిధులు (సామాజిక తనిఖీకి లోబడి).',
    },
    officialUrl: 'https://nrega.nic.in',
    portalLabel: 'NREGA Official Portal',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'GPDP',
    name: { en: 'GPDP Converged Development Priorities', te: 'GPDP సమన్వయ అభివృద్ధి ప్రణాళిక' },
    desc: {
      en: 'Annual participatory Gram Panchayat Development Plan published and monitored on eGramSwaraj.',
      te: 'eGramSwaraj లో నమోదయ్యే వార్షిక గ్రామ పంచాయతీ అభివృద్ధి ప్రణాళిక (GPDP).',
    },
    officialUrl: 'https://egramswaraj.gov.in',
    portalLabel: 'eGramSwaraj GPDP',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'TW_DEPT',
    name: { en: 'Tribal Welfare Department Programmes', te: 'గిరిజన సంక్షేమ శాఖ కార్యక్రమాలు' },
    desc: {
      en: 'State and Central Tribal Sub-Plan / Article 275(1) funded works for tribal infrastructure, education, and livelihoods.',
      te: 'గిరిజన మౌలిక వసతులు, విద్య మరియు జీవనోపాధుల కోసం గిరిజన సంక్షేమ శాఖ నిధులు.',
    },
    officialUrl: 'https://tribal.nic.in',
    portalLabel: 'Ministry of Tribal Affairs',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'ITDA',
    name: {
      en: 'ITDA Development Funding (Agency Convergence)',
      te: 'ITDA అభివృద్ధి నిధులు (ఏజెన్సీ సమన్వయం)',
    },
    desc: {
      en: 'Infrastructure, health, livelihood, and connectivity projects coordinated by Integrated Tribal Development Agency in Scheduled Areas.',
      te: 'షెడ్యూల్డ్ ప్రాంతాలలో ITDA ద్వారా సమన్వయం చేయబడే అభివృద్ధి పనులు.',
    },
    officialUrl: 'https://itdapaderu.com',
    portalLabel: 'ITDA Paderu',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'AUDIT_ONLINE',
    name: {
      en: 'Panchayat Audit & CAG Compliance (AuditOnline)',
      te: 'పంచాయతీ ఆడిట్ & CAG పారదర్శకత (AuditOnline)',
    },
    desc: {
      en: 'Official web portal by MoPR supporting internal/external audits, local audit reports, and action-taken reports (ATRs) linked with eGramSwaraj.',
      te: 'పంచాయతీ ఖాతాల అంతర్గత/బాహ్య ఆడిట్ మరియు చర్యల నివేదికల (ATR) అధికారిక పోర్టల్.',
    },
    officialUrl: 'https://auditonline.gov.in',
    portalLabel: 'AuditOnline Portal',
    saluguReceiptStatus: 'pending_verification',
  },
  {
    code: 'STATE_DIST',
    name: { en: 'District & State Development Programmes', te: 'జిల్లా & రాష్ట్ర అభివృద్ధి కార్యక్రమాలు' },
    desc: {
      en: 'Sectoral state/district grants (drinking water, housing, solar lighting, roads) — verify official sanctions before citing amounts.',
      te: 'తాగునీరు, గృహనిర్మాణం, రోడ్లు మరియు సౌర దీపాల కోసం జిల్లా/రాష్ట్ర నిధులు.',
    },
    officialUrl: 'https://panchayat.gov.in',
    portalLabel: 'MoPR Portal',
    saluguReceiptStatus: 'pending_verification',
  },
];
