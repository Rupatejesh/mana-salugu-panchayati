/**
 * Phase 14 — Official Cultural, Heritage, Tourism & GIS Source Registry
 * and General Regional Awareness Seed Data.
 *
 * STRICT TRUTH POLICY:
 * - ZERO fabricated Salugu-specific oral histories, events, sacred ceremonies, or GIS markers.
 * - Every cultural guide is honestly scoped as `asr_regional` or `national_context`.
 * - Every record remains `verification.status: 'pending_verification'` until qualified review
 *   and documented community consent (`culturalConsentStatus`).
 */
export const HERITAGE_SOURCES_REGISTRY = [
  {
    key: 'mota-gov',
    title: 'Ministry of Tribal Affairs (MoTA)',
    url: 'https://tribal.nic.in',
    publisher: 'Government of India',
    domainType: 'tribal_culture',
  },
  {
    key: 'tri-tribal',
    title: 'Tribal Research Institutes Portal',
    url: 'https://tritribal.gov.in',
    publisher: 'Ministry of Tribal Affairs / State TRIs',
    domainType: 'tribal_research',
  },
  {
    key: 'ap-tourism',
    title: 'Andhra Pradesh Tourism Authority (APTDC)',
    url: 'https://tourism.ap.gov.in',
    publisher: 'Government of Andhra Pradesh',
    domainType: 'tourism',
  },
  {
    key: 'ministry-culture',
    title: 'Ministry of Culture',
    url: 'https://www.indiaculture.gov.in',
    publisher: 'Government of India',
    domainType: 'culture',
  },
  {
    key: 'lgd-directory',
    title: 'Local Government Directory (LGD)',
    url: 'https://lgdirectory.gov.in',
    publisher: 'Ministry of Panchayati Raj',
    domainType: 'gis_boundaries',
  },
  {
    key: 'osm-tile-policy',
    title: 'OpenStreetMap Tile Usage Policy',
    url: 'https://operations.osmfoundation.org/policies/tiles/',
    publisher: 'OpenStreetMap Foundation',
    domainType: 'gis_mapping',
  },
  {
    key: 'osm-copyright',
    title: 'OpenStreetMap Copyright & ODbL Attribution',
    url: 'https://www.openstreetmap.org/copyright',
    publisher: 'OpenStreetMap Contributors',
    domainType: 'gis_attribution',
  },
];

export const HERITAGE_ARTICLES_SEED = [
  // === HERITAGE MUSEUM (ASR Regional & National Context) ===
  {
    slug: 'asr-eastern-ghats-tribal-history-context',
    recordType: 'heritage',
    category: 'regional_history',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Eastern Ghats & Alluri Sitharama Raju District — Regional Heritage Context',
      te: 'తూర్పు కనుమలు & అల్లూరి సీతారామరాజు జిల్లా — ప్రాంతీయ వారసత్వ నేపథ్యం',
    },
    summary: {
      en: 'General regional context on the highland ecology, forest-dependent communities, and cultural heritage of the Eastern Ghats Agency area. Salugu-specific local histories will be added only with verified community narratives.',
      te: 'తూర్పు కనుమల కొండ ప్రాంత పర్యావరణం, అటవీ ఆధారిత సమాజాలు మరియు ప్రాంతీయ వారసత్వంపై సాధారణ అవగాహన. సలుగు ప్రత్యేక చరిత్ర గ్రామస్తుల ధృవీకరణతోనే చేర్చబడుతుంది.',
    },
    body: {
      en: 'This Digital Heritage Museum separates verified Salugu Gram Panchayat histories from broader Alluri Sitharama Raju (ASR) district context. Oral traditions, indigenous architecture, and historical milestones specific to Salugu are intentionally held empty until documented with community elders and appropriate consent.',
      te: 'ఈ డిజిటల్ మ్యూజియం అల్లూరి సీతారామరాజు జిల్లా సాధారణ సమాచారాన్ని సలుగు గ్రామ ప్రత్యేక వారసత్వం నుండి స్పష్టంగా వేరు చేస్తుంది. సలుగు పెద్దల సమ్మతి మరియు ధృవీకరణ తర్వాత మాత్రమే స్థానిక చరిత్ర చేర్చబడుతుంది.',
    },
    timelinePeriod: 'General regional context',
    culturalConsentStatus: 'pending',
    sourceReferences: [
      {
        title: 'Ministry of Tribal Affairs',
        url: 'https://tribal.nic.in',
        publisher: 'Govt. of India',
      },
      { title: 'TRI Portal', url: 'https://tritribal.gov.in', publisher: 'MoTA' },
    ],
  },
  {
    slug: 'bamboo-handicrafts-traditional-knowledge',
    recordType: 'heritage',
    category: 'crafts',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Bamboo Craftsmanship, Traditional Weaving & Forest-Based Knowledge',
      te: 'వెదురు కళాఖండాలు, సాంప్రదాయ నేత & అటవీ ఆధారిత జ్ఞానం',
    },
    summary: {
      en: 'Overview of sustainable bamboo utility crafts, natural materials, and intergenerational skills across Eastern Ghats tribal regions.',
      te: 'తూర్పు కనుమల గిరిజన ప్రాంతాలలో వెదురు హస్తకళలు, సహజ వస్తువులు మరియు తరతరాలుగా వస్తున్న నైపుణ్యాలపై అవగాహన.',
    },
    body: {
      en: 'Traditional ecological knowledge, bamboo weaving, food preparation, and natural dyes belong to the communities who sustain them. Commercial reproduction or attribution requires informed community consent and fair recognition of artisans.',
      te: 'సాంప్రదాయ జ్ఞానం, వెదురు అల్లిక మరియు సహజ ఆహార పద్ధతులు ఆయా సమాజాల హక్కు. వీటిని ప్రచురించడానికి లేదా ఉపయోగించడానికి స్పష్టమైన సమ్మతి మరియు కళాకారులకు తగిన గుర్తింపు అవసరం.',
    },
    culturalConsentStatus: 'pending',
    sourceReferences: [
      {
        title: 'TRIFED',
        url: 'https://trifed.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
    ],
  },
  {
    slug: 'constitutional-protection-of-tribal-culture',
    recordType: 'heritage',
    category: 'constitutional_safeguards',
    scopeLevel: 'national_context',
    title: {
      en: 'Constitutional Safeguards for Tribal Languages, Scripts & Culture',
      te: 'గిరిజన భాషలు, లిపులు & సంస్కృతికి రాజ్యాంగ రక్షణలు',
    },
    summary: {
      en: 'Articles 29(1), 46, and the Fifth Schedule safeguard the right of communities to conserve distinct languages, scripts, and cultural traditions.',
      te: 'ఆర్టికల్ 29(1), 46 మరియు 5వ షెడ్యూల్ తమ ప్రత్యేక భాష, లిపి మరియు సంస్కృతిని సంరక్షించుకునే హక్కును కల్పిస్తాయి.',
    },
    body: {
      en: 'Under Article 29(1) of the Constitution of India, any section of citizens residing in India with a distinct language, script, or culture has the right to conserve it. This page links directly to the SALUGU 360° Tribal Rights Centre for detailed statutory guides.',
      te: 'భారత రాజ్యాంగం ఆర్టికల్ 29(1) ప్రకారం ప్రత్యేక భాష, లిపి లేదా సంస్కృతి కలిగిన పౌరులు వాటిని సంరక్షించుకునే హక్కును కలిగి ఉన్నారు.',
    },
    culturalConsentStatus: 'not_applicable',
    sourceReferences: [
      {
        title: 'Ministry of Tribal Affairs',
        url: 'https://tribal.nic.in',
        publisher: 'Govt. of India',
      },
      {
        title: 'Ministry of Culture',
        url: 'https://www.indiaculture.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'traditional-hill-food-culture-millets',
    recordType: 'heritage',
    category: 'food_culture',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Traditional Hill Food Culture, Millets & Sustainable Farming',
      te: 'సాంప్రదాయ కొండ ఆహార సంస్కృతి, చిరుధాన్యాలు & స్థిరమైన వ్యవసాయం',
    },
    summary: {
      en: 'Regional awareness of nutritious millet-based diets, seasonal forest foods, and low-impact hill agriculture in the Eastern Ghats.',
      te: 'పోషకాహార చిరుధాన్యాల ఆహారం, కాలానుగుణ అటవీ ఆహారం మరియు పర్యావరణహిత కొండ వ్యవసాయంపై అవగాహన.',
    },
    culturalConsentStatus: 'pending',
    sourceReferences: [{ title: 'ICAR', url: 'https://icar.org.in', publisher: 'ICAR' }],
  },

  // === CULTURE & FESTIVALS ===
  {
    slug: 'dhimsa-regional-folk-dance-awareness',
    recordType: 'culture',
    category: 'folk_dance',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Dhimsa & Regional Folk Dances of the Agency Highlands',
      te: 'ధింసా & ఏజెన్సీ కొండ ప్రాంత జానపద నృత్యాలు',
    },
    summary: {
      en: 'General educational introduction to Dhimsa — a celebrated community circle dance of the Araku–Paderu highlands — noting that local ceremonial practices vary by community.',
      te: 'అరకు–పాడేరు ప్రాంతంలో ప్రసిద్ధి చెందిన ధింసా నృత్యంపై సాధారణ అవగాహన. ప్రతి సమాజానికి ప్రత్యేక సాంప్రదాయాలు ఉంటాయని గమనించండి.',
    },
    body: {
      en: 'Dhimsa brings communities together through rhythm, movement, and traditional acoustic instruments. SALUGU 360° does not generalize sacred meanings or attribute ceremonies to specific hamlets without direct community guidance and authorization.',
      te: 'ధింసా నృత్యం లయ, సంగీతం మరియు సమిష్టి ఐక్యతకు ప్రతీక. సమాజ అనుమతి లేకుండా పవిత్రమైన ఆచారాల వివరాలను సాధారణీకరించం లేదా ప్రచురించం.',
    },
    culturalConsentStatus: 'pending',
    sourceReferences: [
      { title: 'AP Tourism', url: 'https://tourism.ap.gov.in', publisher: 'APTDC' },
      {
        title: 'Ministry of Culture',
        url: 'https://www.indiaculture.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'traditional-instruments-tribal-literature',
    recordType: 'culture',
    category: 'music_literature',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Traditional Acoustic Instruments, Folk Songs & Intergenerational Learning',
      te: 'సాంప్రదాయ వాద్యాలు, జానపద గీతాలు & తరతరాల జ్ఞానం',
    },
    summary: {
      en: 'Encouraging respectful documentation of folk melodies, storytelling, and children’s cultural learning with full attribution to artists and families.',
      te: 'కళాకారులకు తగిన గుర్తింపుతో జానపద గీతాలు, కథలు మరియు పిల్లల సాంస్కృతిక విద్యను సంరక్షించడం.',
    },
    culturalConsentStatus: 'pending',
    sourceReferences: [
      {
        title: 'Ministry of Culture',
        url: 'https://www.indiaculture.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },

  // === ORAL HISTORY ARCHIVE POLICY ===
  {
    slug: 'oral-history-consent-and-withdrawal-framework',
    recordType: 'oral_history',
    category: 'archive_policy',
    scopeLevel: 'national_context',
    title: {
      en: 'How the Salugu Oral History Archive Protects Elders & Contributors',
      te: 'సలుగు మౌఖిక చరిత్ర ఆర్కైవ్ పెద్దలు మరియు దాతలను ఎలా రక్షిస్తుంది',
    },
    summary: {
      en: 'No interview, recording, or elder story is ever auto-published. Every entry requires informed consent, accurate attribution, guardian consent for minors, and an instant withdrawal path.',
      te: 'ఏ ఇంటర్వ్యూ లేదా రికార్డింగ్ స్వయంగా ప్రచురించబడదు. స్పష్టమైన సమ్మతి, గుర్తింపు, మైనర్లకు సంరక్షకుల సమ్మతి మరియు ఎప్పుడైనా ఉపసంహరించుకునే హక్కు తప్పనిసరి.',
    },
    body: {
      en: 'Our Digital Oral History Archive is ready to preserve voluntarily shared village memories, agricultural wisdom, and local-language songs. Sacred or restricted knowledge stays strictly offline unless community leaders authorize public sharing.',
      te: 'గ్రామ జ్ఞాపకాలు, వ్యవసాయ అనుభవాలు మరియు స్థానిక గీతాలను స్వచ్ఛంద సమ్మతితో భద్రపరచడానికి ఈ ఆర్కైవ్ సిద్ధంగా ఉంది.',
    },
    culturalConsentStatus: 'not_applicable',
    sourceReferences: [{ title: 'TRI Portal', url: 'https://tritribal.gov.in', publisher: 'MoTA' }],
  },

  // === RESPONSIBLE TOURISM ===
  {
    slug: 'eastern-ghats-responsible-visitor-etiquette',
    recordType: 'tourism',
    category: 'etiquette',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Responsible Visitor Etiquette & Cultural Respect in Tribal Highlands',
      te: 'గిరిజన కొండ ప్రాంతాలలో బాధ్యతాయుత పర్యాటక మర్యాద & సాంస్కృతిక గౌరవం',
    },
    summary: {
      en: 'Practical etiquette for visitors travelling across the Alluri Sitharama Raju highlands — ask before photographing people, avoid single-use plastic, and respect community privacy.',
      te: 'అల్లూరి సీతారామరాజు జిల్లా పర్యటనలో పాటించాల్సిన మర్యాదలు — అనుమతి లేకుండా ఫోటోలు తీయకండి, ప్లాస్టిక్ వాడకండి, గ్రామ గోప్యతను గౌరవించండి.',
    },
    etiquetteNotes: {
      en: 'Always request verbal consent before photographing individuals or homes. Never enter sacred groves or restricted forest zones without permission. Carry all waste back out of hill villages.',
      te: 'వ్యక్తులు లేదా ఇళ్లను ఫోటో తీయడానికి ముందు తప్పనిసరిగా అనుమతి తీసుకోండి. పవిత్ర స్థలాలు లేదా నిషిద్ధ అటవీ ప్రాంతాల్లో అనుమతి లేకుండా ప్రవేశించకండి. చెత్తను తిరిగి మీతోనే తీసుకెళ్లండి.',
    },
    culturalConsentStatus: 'not_applicable',
    sourceReferences: [
      { title: 'AP Tourism Official', url: 'https://tourism.ap.gov.in', publisher: 'APTDC' },
    ],
  },
  {
    slug: 'asr-coffee-landscapes-conservation',
    recordType: 'tourism',
    category: 'nature_conservation',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Shade Coffee Hills, Waterfalls & Forest Conservation (ASR District — Not Salugu-Specific)',
      te: 'నీడ కాఫీ తోటలు, జలపాతాలు & అటవీ సంరక్షణ (ASR జిల్లా — సలుగు ప్రత్యేకం కాదు)',
    },
    summary: {
      en: 'Regional environmental awareness covering Eastern Ghats forest ecosystems and community-led conservation. No unverified routes, fees, timings, or stays are published here.',
      te: 'తూర్పు కనుమల అటవీ పర్యావరణ వ్యవస్థలపై ప్రాంతీయ అవగాహన. ధృవీకరించని మార్గాలు, ఫీజులు లేదా వసతి వివరాలు ఇక్కడ ప్రచురించబడవు.',
    },
    body: {
      en: 'Travelers seeking official tourism itineraries, authorized stays, or seasonal waterfall safety updates should consult AP Tourism (tourism.ap.gov.in) directly. SALUGU 360° does not process bookings, payments, or publish sensitive wildlife/sacred locations.',
      te: 'అధికారిక పర్యాటక వివరాల కోసం AP టూరిజం (tourism.ap.gov.in) వెబ్‌సైట్‌ను సంప్రదించండి. ఇక్కడ బుకింగ్ లేదా చెల్లింపు సేవలు లేవు.',
    },
    culturalConsentStatus: 'not_applicable',
    sourceReferences: [
      { title: 'AP Tourism Official', url: 'https://tourism.ap.gov.in', publisher: 'APTDC' },
      {
        title: 'Coffee Board of India',
        url: 'https://coffeeboard.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'community-livelihoods-fair-handicraft-support',
    recordType: 'tourism',
    category: 'livelihoods',
    scopeLevel: 'asr_regional',
    title: {
      en: 'Supporting Local Artisans & Zero-Waste Rural Tourism',
      te: 'స్థానిక కళాకారులకు మద్దతు & ప్లాస్టిక్ రహిత గ్రామీణ పర్యాటకం',
    },
    summary: {
      en: 'Guidelines for encouraging fair direct compensation to tribal artisans, SHGs, and coffee growers without exploitative middlemen or fabricated endorsements.',
      te: 'మధ్యవర్తులు లేకుండా గిరిజన కళాకారులు, SHGలు మరియు కాఫీ రైతులకు న్యాయమైన మద్దతు ఇచ్చే మార్గదర్శకాలు.',
    },
    culturalConsentStatus: 'not_applicable',
    sourceReferences: [
      {
        title: 'TRIFED',
        url: 'https://trifed.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
    ],
  },
];
