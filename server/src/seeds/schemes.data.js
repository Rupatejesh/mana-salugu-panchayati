/**
 * Bilingual Government Schemes Seed — SALUGU 360° (Phase 11)
 * Covers all 18 canonical SCHEME_CATEGORIES, prioritizing ST / AP / ASR District / ITDA Paderu.
 * ZERO fabricated rupee benefit amounts, income ceilings, deadlines, or local contact numbers.
 * Operational status (`active` vs `unknown`) is separated from `verification.status` (`pending_verification`).
 */
export const SCHEMES_SEED = [
  {
    slug: 'pm-janman-tribal-welfare',
    title: {
      en: 'PM-JANMAN & Tribal Welfare Mission (PVTG / ST Convergence)',
      te: 'PM-JANMAN & గిరిజన సంక్షేమ మిషన్',
    },
    category: 'tribal_welfare',
    department: 'Ministry of Tribal Affairs / AP Tribal Welfare & ITDA',
    objective: {
      en: 'Multi-departmental convergence for housing, safe drinking water, roads, electricity, health, nutrition, and livelihoods in eligible tribal habitations.',
      te: 'అర్హులైన గిరిజన ఆవాసాలలో గృహనిర్మాణం, తాగునీరు, రోడ్లు, విద్యుత్, ఆరోగ్యం మరియు జీవనోపాధి సేవల సమన్వయం.',
    },
    targetBeneficiaries: {
      en: 'Particularly Vulnerable Tribal Groups (PVTGs) and notified ST habitations (verify local inclusion with ITDA).',
      te: 'PVTG మరియు అర్హులైన ST ఆవాసాలు (స్థానిక అర్హతను ITDA వద్ద ధృవీకరించుకోండి).',
    },
    geographicApplicability: {
      en: 'India (selected notified tribal/PVTG habitations, incl. eligible AP Scheduled Areas)',
      te: 'భారతదేశం (ఎంపిక చేయబడిన గిరిజన/PVTG ఆవాసాలు)',
    },
    eligibility: {
      en: 'Determined strictly by official habitations/community lists notified by Ministry of Tribal Affairs & State Tribal Welfare.',
      te: 'కేంద్ర గిరిజన వ్యవహారాల మంత్రిత్వ శాఖ మరియు రాష్ట్ర గిరిజన సంక్షేమ శాఖ అధికారిక జాబితా ప్రకారం నిర్ధారించబడుతుంది.',
    },
    eligibilityTags: ['st', 'household', 'forest_dweller'],
    benefits: {
      en: 'Convergence benefits across participating departments. Verify current component-wise entitlements on tribal.nic.in or myscheme.gov.in.',
      te: 'వివిధ శాఖల సమన్వయ ప్రయోజనాలు. తాజా ప్రయోజనాలను tribal.nic.in లేదా myscheme.gov.in లో సరిచూడండి.',
    },
    requiredDocs: [
      {
        en: 'ST / PVTG community proof (when requested by officials)',
        te: 'ST / PVTG కుల ధృవీకరణ (అవసరమైనప్పుడు)',
      },
      {
        en: 'Residence / household verification via Grama Sachivalayam',
        te: 'గ్రామ సచివాలయం ద్వారా నివాస ధృవీకరణ',
      },
    ],
    applicationProcess: {
      en: 'Contact ITDA / Grama Sachivalayam or check scheme components on myscheme.gov.in.',
      te: 'ITDA / గ్రామ సచివాలయాన్ని సంప్రదించండి లేదా myscheme.gov.in లో చూడండి.',
    },
    officialUrl: 'https://tribal.nic.in',
    status: 'active',
    keywords: ['pm-janman', 'pvtg', 'tribal', 'itda', 'convergence'],
    sourceReferences: [
      {
        title: 'Ministry of Tribal Affairs',
        url: 'https://tribal.nic.in',
        publisher: 'Govt. of India',
      },
      { title: 'myScheme Portal', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'ap-st-education-hostels',
    title: {
      en: 'Tribal Welfare Residential Schools & Ashram Education Support',
      te: 'గిరిజన సంక్షేమ గురుకుల & ఆశ్రమ పాఠశాలల విద్యా సహాయం',
    },
    category: 'education',
    department: 'AP Tribal Welfare Dept / ITDA Paderu',
    objective: {
      en: 'Provides access to residential schooling, elementary/secondary education support, and tribal welfare hostel facilities.',
      te: 'గిరిజన విద్యార్థులకు గురుకుల పాఠశాలలు, ఆశ్రమ పాఠశాలలు మరియు హాస్టల్ వసతుల ద్వారా నాణ్యమైన విద్య.',
    },
    targetBeneficiaries: { en: 'Scheduled Tribe students', te: 'షెడ్యూల్డ్ తెగల విద్యార్థులు' },
    geographicApplicability: {
      en: 'Andhra Pradesh (incl. ASR District)',
      te: 'ఆంధ్రప్రదేశ్ (ASR జిల్లా సహా)',
    },
    eligibility: {
      en: 'Check current academic-year admission rules, class levels, and community criteria with ITDA / school authorities.',
      te: 'తాజా విద్యా సంవత్సర ప్రవేశ నియమాలను ITDA / పాఠశాల అధికారుల వద్ద ధృవీకరించుకోండి.',
    },
    eligibilityTags: ['st', 'student', 'child'],
    benefits: {
      en: 'Verify current residential/study support components directly via official AP Tribal Welfare admission notifications.',
      te: 'ప్రవేశాలు మరియు వసతి వివరాలను అధికారిక గిరిజన సంక్షేమ ప్రకటనలలో పరిశీలించండి.',
    },
    requiredDocs: [
      { en: 'Transfer / Study certificate', te: 'టీసీ / స్టడీ సర్టిఫికేట్' },
      { en: 'ST community certificate', te: 'ST కుల ధృవీకరణ పత్రం' },
    ],
    applicationProcess: {
      en: 'Apply during official admission windows via ITDA / school / Grama Sachivalayam.',
      te: 'అధికారిక ప్రవేశ సమయంలో ITDA / పాఠశాల / గ్రామ సచివాలయం ద్వారా దరఖాస్తు చేయండి.',
    },
    officialUrl: 'https://tribal.nic.in',
    status: 'unknown',
    keywords: ['education', 'ashram', 'residential', 'school', 'st'],
    sourceReferences: [
      {
        title: 'Ministry of Tribal Affairs',
        url: 'https://tribal.nic.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'jnanabhumi-nsp-st-scholarships',
    title: {
      en: 'Pre-Matric & Post-Matric Scholarships for ST Students (Jnanabhumi / NSP)',
      te: 'ST విద్యార్థులకు ప్రీ-మెట్రిక్ & పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్‌లు (జ్ఞానభూమి / NSP)',
    },
    category: 'scholarships',
    department: 'AP Tribal Welfare Dept / Ministry of Tribal Affairs',
    objective: {
      en: 'Financial assistance for eligible ST students pursuing school and higher education through state (Jnanabhumi) and national (NSP) portals.',
      te: 'అర్హులైన ST విద్యార్థుల పాఠశాల మరియు ఉన్నత విద్య కోసం ఆర్థిక సహాయం (జ్ఞానభూమి / NSP).',
    },
    targetBeneficiaries: { en: 'Eligible ST students', te: 'అర్హులైన ST విద్యార్థులు' },
    geographicApplicability: { en: 'Andhra Pradesh & India', te: 'ఆంధ్రప్రదేశ్ & భారతదేశం' },
    eligibility: {
      en: 'Verify current family income limit, attendance requirements, and course eligibility on jnanabhumi.ap.gov.in / scholarships.gov.in.',
      te: 'తాజా ఆదాయ పరిమితి, హాజరు మరియు కోర్సు అర్హతలను అధికారిక పోర్టళ్లలో సరిచూడండి.',
    },
    eligibilityTags: ['st', 'student', 'youth'],
    benefits: {
      en: 'Verify current maintenance/tuition reimbursement rules on Jnanabhumi and National Scholarship Portal (no fixed amount assumed here).',
      te: 'తాజా స్కాలర్‌షిప్ మొత్తాలను మరియు నిబంధనలను అధికారిక పోర్టల్‌లో పరిశీలించండి.',
    },
    requiredDocs: [
      { en: 'ST community certificate', te: 'ST కుల ధృవీకరణ పత్రం' },
      { en: 'Income certificate (per official portal rule)', te: 'ఆదాయ ధృవీకరణ పత్రం' },
      { en: 'Bonafide / institution admission proof', te: 'బోనఫైడ్ / కళాశాల ప్రవేశ రుజువు' },
    ],
    applicationProcess: {
      en: 'Submit online exclusively on jnanabhumi.ap.gov.in (AP state) or scholarships.gov.in (Central NSP) during open windows.',
      te: 'అధికారిక గడువులోగా jnanabhumi.ap.gov.in లేదా scholarships.gov.in లో మాత్రమే దరఖాస్తు చేయండి.',
    },
    officialUrl: 'https://jnanabhumi.ap.gov.in',
    status: 'unknown',
    keywords: ['scholarship', 'jnanabhumi', 'nsp', 'pre-matric', 'post-matric', 'st'],
    sourceReferences: [
      {
        title: 'AP Jnanabhumi Portal',
        url: 'https://jnanabhumi.ap.gov.in',
        publisher: 'Govt. of Andhra Pradesh',
      },
      {
        title: 'National Scholarship Portal',
        url: 'https://scholarships.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'ayushman-bharat-pmjay',
    title: {
      en: 'Ayushman Bharat — PM-JAY (National Health Protection)',
      te: 'ఆయుష్మాన్ భారత్ — PM-JAY (ఆరోగ్య రక్షణ)',
    },
    category: 'healthcare',
    department: 'National Health Authority (NHA) / State Health Agency',
    objective: {
      en: 'Cashless secondary and tertiary hospital care coverage for eligible families at empanelled hospitals.',
      te: 'అర్హులైన కుటుంబాలకు ఎంప్యానెల్ ఆసుపత్రులలో నగదు రహిత వైద్య సేవలు.',
    },
    targetBeneficiaries: { en: 'Eligible low-income & notified households', te: 'అర్హులైన కుటుంబాలు' },
    geographicApplicability: { en: 'India', te: 'భారతదేశం' },
    eligibility: {
      en: 'Check family eligibility strictly on beneficiary.nha.gov.in (do not rely on third-party lists).',
      te: 'కుటుంబ అర్హతను నేరుగా beneficiary.nha.gov.in లో ధృవీకరించుకోండి.',
    },
    eligibilityTags: ['household', 'st', 'senior', 'woman', 'child', 'disability'],
    benefits: {
      en: 'Verify current coverage terms and empanelled hospital list on beneficiary.nha.gov.in.',
      te: 'తాజా వైద్య కవరేజీ మరియు ఆసుపత్రుల జాబితాను beneficiary.nha.gov.in లో చూడండి.',
    },
    requiredDocs: [
      {
        en: 'Official household / identity verification requested by NHA portal or PHC',
        te: 'NHA పోర్టల్ లేదా PHC కోరే అధికారిక ధృవీకరణ',
      },
    ],
    applicationProcess: {
      en: 'Verify eligibility and generate card via beneficiary.nha.gov.in or local health desk.',
      te: 'beneficiary.nha.gov.in లేదా స్థానిక ఆరోగ్య కేంద్రం ద్వారా అర్హత తనిఖీ చేయండి.',
    },
    officialUrl: 'https://beneficiary.nha.gov.in',
    status: 'active',
    keywords: ['health', 'pmjay', 'ayushman', 'hospital', 'insurance'],
    sourceReferences: [
      {
        title: 'NHA Beneficiary Portal',
        url: 'https://beneficiary.nha.gov.in',
        publisher: 'National Health Authority',
      },
    ],
  },
  {
    slug: 'icds-poshan-nutrition',
    title: {
      en: 'Anganwadi / ICDS Nutrition Support (Women & Young Children)',
      te: 'అంగన్‌వాడీ / ICDS పోషకాహార సేవలు (మహిళలు & చిన్నారులు)',
    },
    category: 'nutrition',
    department: 'Ministry of Women & Child Development / AP WDCW',
    objective: {
      en: 'Supplementary nutrition, growth monitoring, immunization coordination, and pre-school support through Anganwadi Centres.',
      te: 'అంగన్‌వాడీ కేంద్రాల ద్వారా అనుబంధ పోషకాహారం, ఆరోగ్య పర్యవేక్షణ మరియు పూర్వ ప్రాథమిక విద్య.',
    },
    targetBeneficiaries: {
      en: 'Pregnant women, lactating mothers, and young children',
      te: 'గర్భిణీలు, బాలింతలు మరియు చిన్నారులు',
    },
    geographicApplicability: {
      en: 'India (via local Anganwadi Centres)',
      te: 'భారతదేశం (స్థానిక అంగన్‌వాడీల ద్వారా)',
    },
    eligibility: {
      en: 'Confirm registration and local entitlements at your nearest Anganwadi Centre.',
      te: 'సమీప అంగన్‌వాడీ కేంద్రంలో నమోదు మరియు అర్హత వివరాలను తెలుసుకోండి.',
    },
    eligibilityTags: ['woman', 'child', 'st', 'household'],
    benefits: {
      en: 'Verify current nutrition menu and take-home ration schedule locally at the Anganwadi Centre.',
      te: 'పోషకాహార మెనూ మరియు సేవలను స్థానిక అంగన్‌వాడీ కేంద్రంలో సరిచూడండి.',
    },
    requiredDocs: [
      { en: 'MCP / Mother & Child card (when registering)', te: 'తల్లీ-బిడ్డ (MCP) కార్డు (నమోదు సమయంలో)' },
    ],
    applicationProcess: {
      en: 'Register directly with the Anganwadi Worker / Supervisor in your habitation.',
      te: 'మీ ఆవాసంలోని అంగన్‌వాడీ కార్యకర్త వద్ద నేరుగా నమోదు చేసుకోండి.',
    },
    officialUrl: 'https://www.myscheme.gov.in',
    status: 'active',
    keywords: ['nutrition', 'anganwadi', 'icds', 'poshan', 'maternal'],
    sourceReferences: [
      { title: 'myScheme Portal', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'pm-kisan-pmfby-agriculture',
    title: {
      en: 'PM-KISAN & Pradhan Mantri Fasal Bima Yojana (Farmer Support)',
      te: 'PM-KISAN & ఫసల్ బీమా యోజన (రైతు సహాయం & పంట బీమా)',
    },
    category: 'agriculture',
    department: 'Ministry of Agriculture & Farmers Welfare',
    objective: {
      en: 'Income support registration for eligible landholding farmers (PM-KISAN) and crop-loss insurance awareness (PMFBY).',
      te: 'అర్హులైన రైతులకు ఆదాయ సహాయం (PM-KISAN) మరియు ప్రకృతి వైపరీత్యాల పంట బీమా (PMFBY).',
    },
    targetBeneficiaries: { en: 'Eligible landholding & notified farmers', te: 'అర్హులైన రైతులు' },
    geographicApplicability: { en: 'India', te: 'భారతదేశం' },
    eligibility: {
      en: 'Confirm landholding criteria, e-KYC status, and seasonal crop notification dates on pmkisan.gov.in / pmfby.gov.in.',
      te: 'భూమి అర్హత, e-KYC మరియు పంట బీమా గడువులను అధికారిక పోర్టళ్లలో సరిచూడండి.',
    },
    eligibilityTags: ['farmer', 'st', 'household'],
    benefits: {
      en: 'Check current official installment schedule and insurance premium terms strictly on official portals.',
      te: 'తాజా కిస్తీలు మరియు బీమా ప్రీమియం వివరాలను అధికారిక పోర్టళ్లలోనే చూడండి.',
    },
    requiredDocs: [
      {
        en: 'Verified land record reference (check with Village Revenue / Sachivalayam)',
        te: 'ధృవీకృత భూ రికార్డు వివరాలు',
      },
    ],
    applicationProcess: {
      en: 'Check status or register via pmkisan.gov.in / pmfby.gov.in or Rythu Seva Kendra.',
      te: 'pmkisan.gov.in / pmfby.gov.in లేదా రైతు సేవా కేంద్రం ద్వారా నమోదు చేయండి.',
    },
    officialUrl: 'https://pmkisan.gov.in',
    status: 'active',
    keywords: ['agriculture', 'pm-kisan', 'pmfby', 'farmer', 'crop-insurance'],
    sourceReferences: [
      { title: 'PM-KISAN Portal', url: 'https://pmkisan.gov.in', publisher: 'Govt. of India' },
      { title: 'PMFBY Portal', url: 'https://pmfby.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'tribal-coffee-horticulture-support',
    title: {
      en: 'Tribal Coffee, Millets & Horticulture Livelihood Support (ASR / ITDA)',
      te: 'గిరిజన కాఫీ, చిరుధాన్యాలు & ఉద్యానవన జీవనోపాధి మద్దతు',
    },
    category: 'rural_development',
    department: 'ITDA Paderu / Horticulture Dept / Tribal Welfare',
    objective: {
      en: 'Supports sustainable hill agriculture — shade-grown coffee, pepper, horticulture, and millets — via agency convergence programs.',
      te: 'ఏజెన్సీ ప్రాంతాల్లో కాఫీ, మిరియాలు, ఉద్యానవనాలు మరియు చిరుధాన్యాల స్థిరమైన సాగుకు ప్రోత్సాహం.',
    },
    targetBeneficiaries: {
      en: 'Tribal farmers & FPOs in Agency Areas',
      te: 'ఏజెన్సీ గిరిజన రైతులు & FPOలు',
    },
    geographicApplicability: {
      en: 'Alluri Sitharama Raju District (verify locally)',
      te: 'అల్లూరి సీతారామరాజు జిల్లా',
    },
    eligibility: {
      en: 'Confirm seasonal seedling/subsidy programs directly with ITDA Paderu / Horticulture Officer.',
      te: 'తాజా సీజనల్ కార్యక్రమాలను ITDA పాడేరు / ఉద్యానవన అధికారి వద్ద ధృవీకరించుకోండి.',
    },
    eligibilityTags: ['farmer', 'st', 'forest_dweller'],
    benefits: {
      en: 'Verify current input/training components directly with local departments (no unverified subsidy rates listed).',
      te: 'సహాయ వివరాలను స్థానిక శాఖల వద్ద మాత్రమే ధృవీకరించుకోండి.',
    },
    requiredDocs: [
      {
        en: 'Local farmer / cultivation verification per department notice',
        te: 'శాఖ ప్రకటన ప్రకారం రైతు/సాగు ధృవీకరణ',
      },
    ],
    applicationProcess: {
      en: 'Approach ITDA Paderu / Mandal Horticulture Officer / Rythu Seva Kendra.',
      te: 'ITDA పాడేరు / మండల ఉద్యానవన అధికారిని సంప్రదించండి.',
    },
    officialUrl: 'https://www.myscheme.gov.in',
    status: 'unknown',
    keywords: ['coffee', 'horticulture', 'millets', 'itda', 'paderu', 'organic'],
    sourceReferences: [
      { title: 'myScheme Portal', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'van-dhan-trifed-mfp',
    title: {
      en: 'Van Dhan Vikas Yojana & MFP Livelihood Support (TRIFED)',
      te: 'వన్ ధన్ వికాస్ యోజన & చిన్నతరహా అటవీ ఉత్పత్తుల (MFP) మద్దతు',
    },
    category: 'forest_livelihoods',
    department: 'TRIFED / Ministry of Tribal Affairs',
    objective: {
      en: 'Value addition, training, and market linkage for tribal gatherers collecting Minor Forest Produce (MFP) via Van Dhan Vikas Kendras.',
      te: 'చిన్నతరహా అటవీ ఉత్పత్తుల (MFP) సేకరణ, విలువ ఆధారిత ప్రాసెసింగ్ మరియు మార్కెటింగ్ మద్దతు.',
    },
    targetBeneficiaries: {
      en: 'Tribal MFP gatherers & SHG collectives',
      te: 'గిరిజన MFP సేకరణదారులు & SHGలు',
    },
    geographicApplicability: {
      en: 'India (incl. AP Scheduled Areas)',
      te: 'భారతదేశం (ఏపీ షెడ్యూల్డ్ ప్రాంతాలు సహా)',
    },
    eligibility: {
      en: 'Verify VDVK membership and current MFP support lists via TRIFED (trifed.tribal.gov.in) / ITDA / GCC.',
      te: 'VDVK సభ్యత్వం మరియు తాజా MFP జాబితాను TRIFED / ITDA వద్ద ధృవీకరించుకోండి.',
    },
    eligibilityTags: ['st', 'forest_dweller', 'woman', 'artisan'],
    benefits: {
      en: 'Check current official MSP-for-MFP updates and training guidelines on trifed.tribal.gov.in.',
      te: 'తాజా MFP ధరలు మరియు శిక్షణ వివరాలను trifed.tribal.gov.in లో చూడండి.',
    },
    requiredDocs: [
      { en: 'SHG / collective registration proof (per VDVK notice)', te: 'SHG / సంఘం నమోదు వివరాలు' },
    ],
    applicationProcess: {
      en: 'Coordinate via local SHG / Gram Sabha / ITDA / GCC procurement centre.',
      te: 'స్థానిక SHG / గ్రామ సభ / ITDA / GCC ద్వారా సంప్రదించండి.',
    },
    officialUrl: 'https://trifed.tribal.gov.in',
    status: 'active',
    keywords: ['van-dhan', 'trifed', 'mfp', 'forest', 'livelihoods'],
    sourceReferences: [
      {
        title: 'TRIFED Official Portal',
        url: 'https://trifed.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
    ],
  },
  {
    slug: 'mgnrega-rural-employment',
    title: {
      en: 'MGNREGA — Rural Wage Employment Guarantee',
      te: 'MGNREGA — గ్రామీణ వేతన ఉపాధి హామీ పథకం',
    },
    category: 'employment',
    department: 'Ministry of Rural Development / AP Rural Development',
    objective: {
      en: 'Statutory wage employment opportunity for registered rural households volunteering for unskilled manual work.',
      te: 'నమోదిత గ్రామీణ కుటుంబాలకు నైపుణ్యం అవసరం లేని పనుల ద్వారా వేతన ఉపాధి హామీ.',
    },
    targetBeneficiaries: {
      en: 'Adult members of rural households',
      te: 'గ్రామీణ కుటుంబాల వయోజన సభ్యులు',
    },
    geographicApplicability: { en: 'Rural India (incl. Salugu GP)', te: 'గ్రామీణ భారతదేశం' },
    eligibility: {
      en: 'Requires an official Job Card issued through the Gram Panchayat / MPDO.',
      te: 'గ్రామ పంచాయతీ / MPDO ద్వారా జారీ అయిన అధికారిక జాబ్ కార్డ్ అవసరం.',
    },
    eligibilityTags: ['household', 'st', 'woman', 'youth'],
    benefits: {
      en: 'Verify current notified daily wage rate on nrega.nic.in (do not assume outdated rates).',
      te: 'ప్రస్తుత రోజువారీ వేతన రేటును nrega.nic.in లో సరిచూడండి.',
    },
    requiredDocs: [
      {
        en: 'Job Card application via Gram Panchayat / Field Assistant',
        te: 'గ్రామ పంచాయతీ ద్వారా జాబ్ కార్డ్ దరఖాస్తు',
      },
    ],
    applicationProcess: {
      en: 'Apply for Job Card or demand work at Gram Panchayat / MPDO; track status on nrega.nic.in.',
      te: 'గ్రామ పంచాయతీ / MPDO వద్ద దరఖాస్తు చేయండి; nrega.nic.in లో స్థితి చూడండి.',
    },
    officialUrl: 'https://nrega.nic.in',
    status: 'active',
    keywords: ['mgnrega', 'nrega', 'employment', 'job-card', 'wages'],
    sourceReferences: [
      {
        title: 'NREGA Official Portal',
        url: 'https://nrega.nic.in',
        publisher: 'Ministry of Rural Development',
      },
    ],
  },
  {
    slug: 'apssdc-youth-skills',
    title: {
      en: 'APSSDC Youth Skill Development & Placement Programs',
      te: 'APSSDC యువత నైపుణ్యాభివృద్ధి & ఉపాధి శిక్షణ',
    },
    category: 'skill_development',
    department: 'AP State Skill Development Corporation (APSSDC)',
    objective: {
      en: 'Industry-aligned training, certification, and placement-oriented skill courses for youth across Andhra Pradesh.',
      te: 'ఆంధ్రప్రదేశ్ యువతకు పరిశ్రమ ఆధారిత నైపుణ్య శిక్షణ, ధృవపత్రాలు మరియు ఉపాధి మార్గాలు.',
    },
    targetBeneficiaries: { en: 'Youth & job seekers', te: 'యువత & ఉద్యోగార్థులు' },
    geographicApplicability: { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
    eligibility: {
      en: 'Course-specific age and education criteria vary; check apssdc.in directly.',
      te: 'కోర్సు వారీగా వయస్సు & విద్య అర్హతలు వేర్వేరుగా ఉంటాయి; apssdc.in లో చూడండి.',
    },
    eligibilityTags: ['youth', 'student', 'st', 'woman'],
    benefits: {
      en: 'Verify open training batches and placement drives exclusively on apssdc.in.',
      te: 'తాజా శిక్షణ బ్యాచ్‌లను apssdc.in లో మాత్రమే ధృవీకరించుకోండి.',
    },
    requiredDocs: [
      {
        en: 'Education proof per selected course notice',
        te: 'ఎంచుకున్న కోర్సుకు అవసరమైన విద్యార్హత పత్రాలు',
      },
    ],
    applicationProcess: {
      en: 'Browse and register on apssdc.in (never pay unauthorized middlemen).',
      te: 'apssdc.in లో నమోదు చేసుకోండి (అనధికార వ్యక్తులకు డబ్బు చెల్లించకండి).',
    },
    officialUrl: 'https://apssdc.in',
    status: 'active',
    keywords: ['skills', 'apssdc', 'youth', 'training', 'employment'],
    sourceReferences: [
      {
        title: 'APSSDC Official Portal',
        url: 'https://apssdc.in',
        publisher: 'Govt. of Andhra Pradesh',
      },
    ],
  },
  {
    slug: 'pm-vishwakarma-udyam-entrepreneurship',
    title: {
      en: 'PM Vishwakarma & Udyam MSME Registration (Artisans & Self-Employment)',
      te: 'PM విశ్వకర్మ & ఉద్యమ్ MSME నమోదు (హస్తకళాకారులు & స్వయం ఉపాధి)',
    },
    category: 'entrepreneurship',
    department: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
    objective: {
      en: 'Recognition, skill upgradation, toolkit/credit awareness for traditional artisans (PM Vishwakarma) and micro-enterprise registration (Udyam).',
      te: 'సాంప్రదాయ హస్తకళాకారులకు గుర్తింపు & శిక్షణ (PM విశ్వకర్మ) మరియు సూక్ష్మ వ్యాపార నమోదు (ఉద్యమ్).',
    },
    targetBeneficiaries: {
      en: 'Traditional artisans & micro entrepreneurs',
      te: 'హస్తకళాకారులు & చిన్న వ్యాపారులు',
    },
    geographicApplicability: { en: 'India', te: 'భారతదేశం' },
    eligibility: {
      en: 'Check notified trade list and official terms on pmvishwakarma.gov.in / udyamregistration.gov.in.',
      te: 'అధికారిక నిబంధనలు & వృత్తుల జాబితాను పోర్టల్‌లో సరిచూడండి.',
    },
    eligibilityTags: ['artisan', 'youth', 'woman', 'st'],
    benefits: {
      en: 'Verify current toolkit, training, and credit conditions directly on pmvishwakarma.gov.in.',
      te: 'తాజా రుణ/శిక్షణ నిబంధనలను pmvishwakarma.gov.in లో పరిశీలించండి.',
    },
    requiredDocs: [
      {
        en: 'Official identity & trade details required by portal / CSC',
        te: 'పోర్టల్ / CSC కోరే వివరాలు',
      },
    ],
    applicationProcess: {
      en: 'Apply exclusively via pmvishwakarma.gov.in or udyamregistration.gov.in (free Udyam registration).',
      te: 'pmvishwakarma.gov.in లేదా udyamregistration.gov.in ద్వారా మాత్రమే దరఖాస్తు చేయండి.',
    },
    officialUrl: 'https://pmvishwakarma.gov.in',
    status: 'active',
    keywords: ['entrepreneurship', 'vishwakarma', 'udyam', 'msme', 'artisan'],
    sourceReferences: [
      {
        title: 'PM Vishwakarma',
        url: 'https://pmvishwakarma.gov.in',
        publisher: 'Ministry of MSME',
      },
      {
        title: 'Udyam Registration',
        url: 'https://udyamregistration.gov.in',
        publisher: 'Ministry of MSME',
      },
    ],
  },
  {
    slug: 'women-shg-empowerment',
    title: {
      en: 'Women Self-Help Group (SHG) Livelihoods & Empowerment',
      te: 'మహిళా స్వయం సహాయక సంఘాల (SHG) జీవనోపాధి & సాధికారత',
    },
    category: 'women_child_welfare',
    department: 'AP SERP / Rural Development / Women & Child Welfare',
    objective: {
      en: 'Supports village SHGs with collective savings awareness, livelihood micro-enterprises, and convergence welfare access.',
      te: 'గ్రామ మహిళా సంఘాల ద్వారా పొదుపు, సూక్ష్మ జీవనోపాధులు మరియు సంక్షేమ సేవలకు అనుసంధానం.',
    },
    targetBeneficiaries: { en: 'Rural & tribal women in SHGs', te: 'గ్రామీణ & గిరిజన మహిళలు (SHGలు)' },
    geographicApplicability: { en: 'Andhra Pradesh & India', te: 'ఆంధ్రప్రదేశ్ & భారతదేశం' },
    eligibility: {
      en: 'Confirm current SHG programs and federation criteria via local Village Organization (VO) / Sachivalayam.',
      te: 'స్థానిక గ్రామ సంఘం (VO) / సచివాలయం ద్వారా వివరాలను తెలుసుకోండి.',
    },
    eligibilityTags: ['woman', 'st', 'artisan'],
    benefits: {
      en: 'Check active livelihood and training offers on myscheme.gov.in or local VO office.',
      te: 'ప్రస్తుత జీవనోపాధి & శిక్షణ అవకాశాలను myscheme.gov.in లో చూడండి.',
    },
    requiredDocs: [
      { en: 'SHG passbook / VO membership reference (locally)', te: 'SHG పాస్‌బుక్ / సభ్యత్వ వివరాలు' },
    ],
    applicationProcess: {
      en: 'Coordinate through your Village Organization (VO) / Mandal Mahila Samakhya.',
      te: 'గ్రామ సంఘం (VO) / మండల మహిళా సమాఖ్య ద్వారా సంప్రదించండి.',
    },
    officialUrl: 'https://www.myscheme.gov.in',
    status: 'active',
    keywords: ['women', 'shg', 'serp', 'livelihoods', 'child'],
    sourceReferences: [
      { title: 'myScheme Portal', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'ntr-bharosa-senior-pensions',
    title: {
      en: 'NTR Bharosa Social Security Pensions (Senior Citizens & Vulnerable Groups)',
      te: 'NTR భరోసా సామాజిక భద్రతా పెన్షన్లు (వృద్ధులు & అర్హులు)',
    },
    category: 'senior_citizens',
    department: 'Society for Elimination of Rural Poverty / Govt. of Andhra Pradesh',
    objective: {
      en: 'Monthly social security pension support for eligible senior citizens, widows, single women, and other notified vulnerable groups in Andhra Pradesh.',
      te: 'ఆంధ్రప్రదేశ్‌లో అర్హులైన వృద్ధులు, వితంతువులు, ఒంటరి మహిళలు మరియు ఇతర వర్గాలకు నెలవారీ పెన్షన్.',
    },
    targetBeneficiaries: {
      en: 'Eligible senior citizens, widows & notified categories in AP',
      te: 'ఏపీలో అర్హులైన వృద్ధులు & సంబంధిత వర్గాలు',
    },
    geographicApplicability: { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
    eligibility: {
      en: 'Verify current age, category, and household rules on sspensions.ap.gov.in or Grama Sachivalayam.',
      te: 'తాజా వయస్సు & కుటుంబ అర్హతలను sspensions.ap.gov.in లేదా గ్రామ సచివాలయంలో సరిచూడండి.',
    },
    eligibilityTags: ['senior', 'woman', 'disability', 'st'],
    benefits: {
      en: 'Verify current monthly pension amounts directly on sspensions.ap.gov.in (no hardcoded figures assumed).',
      te: 'తాజా నెలవారీ పెన్షన్ మొత్తాలను sspensions.ap.gov.in లోనే పరిశీలించండి.',
    },
    requiredDocs: [
      {
        en: 'Age / category proof & household verification at Sachivalayam',
        te: 'వయస్సు / వర్గ ధృవీకరణ (సచివాలయం ద్వారా)',
      },
    ],
    applicationProcess: {
      en: 'Apply / verify status through Grama/Ward Sachivalayam and sspensions.ap.gov.in.',
      te: 'గ్రామ/వార్డు సచివాలయం మరియు sspensions.ap.gov.in ద్వారా దరఖాస్తు చేయండి.',
    },
    officialUrl: 'https://sspensions.ap.gov.in',
    status: 'active',
    keywords: ['pension', 'ntr-bharosa', 'senior', 'widow', 'ap'],
    sourceReferences: [
      {
        title: 'AP Social Security Pensions Portal',
        url: 'https://sspensions.ap.gov.in',
        publisher: 'Govt. of Andhra Pradesh',
      },
    ],
  },
  {
    slug: 'udid-swavlamban-disability',
    title: {
      en: 'UDID / Swavlamban Card & Disability Welfare',
      te: 'UDID / స్వావలంబన్ కార్డ్ & దివ్యాంగుల సంక్షేమం',
    },
    category: 'persons_with_disabilities',
    department: 'Dept. of Empowerment of Persons with Disabilities (DEPwD)',
    objective: {
      en: 'Unified Unique Disability ID (UDID) card simplifying access to welfare schemes, certificates, and concessions across India.',
      te: 'దేశవ్యాప్తంగా సంక్షేమ పథకాలు మరియు రాయితీలకు ఏకీకృత వికలాంగుల గుర్తింపు కార్డు (UDID).',
    },
    targetBeneficiaries: { en: 'Persons with Disabilities (PwDs)', te: 'దివ్యాంగులు (PwDs)' },
    geographicApplicability: { en: 'India', te: 'భారతదేశం' },
    eligibility: {
      en: 'Medical assessment and official disability certification per DEPwD guidelines.',
      te: 'అధికారిక వైద్య ధృవీకరణ నిబంధనల ప్రకారం అర్హత.',
    },
    eligibilityTags: ['disability', 'st', 'child', 'senior', 'woman'],
    benefits: {
      en: 'Single national disability identity card; check AP pension & support details on sspensions.ap.gov.in.',
      te: 'జాతీయ ఏకీకృత గుర్తింపు కార్డు; ఏపీ పెన్షన్ వివరాలను sspensions.ap.gov.in లో చూడండి.',
    },
    requiredDocs: [
      {
        en: 'Medical disability assessment records (per hospital/portal rules)',
        te: 'వైద్య ధృవీకరణ రికార్డులు',
      },
    ],
    applicationProcess: {
      en: 'Apply online via swavlambancard.gov.in or authorized District Medical Board.',
      te: 'swavlambancard.gov.in లేదా జిల్లా మెడికల్ బోర్డు ద్వారా దరఖాస్తు చేయండి.',
    },
    officialUrl: 'https://swavlambancard.gov.in',
    status: 'active',
    keywords: ['disability', 'udid', 'swavlamban', 'pwd'],
    sourceReferences: [
      {
        title: 'Swavlamban / UDID Portal',
        url: 'https://swavlambancard.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'pmay-g-rural-housing',
    title: {
      en: 'PMAY-G — Pradhan Mantri Awaas Yojana (Gramin) Housing',
      te: 'PMAY-G — ప్రధాన మంత్రి ఆవాస్ యోజన (గ్రామీణ గృహనిర్మాణం)',
    },
    category: 'housing',
    department: 'Ministry of Rural Development / AP State Housing Corp',
    objective: {
      en: 'Rural housing assistance for eligible houseless or kutcha-house households identified on official verified waitlists.',
      te: 'అర్హులైన గృహవిహీన లేదా కచ్చా ఇళ్ల కుటుంబాలకు గ్రామీణ గృహనిర్మాణ సహాయం.',
    },
    targetBeneficiaries: {
      en: 'Eligible rural households on verified lists',
      te: 'ధృవీకృత జాబితాలోని అర్హులైన గ్రామీణ కుటుంబాలు',
    },
    geographicApplicability: { en: 'Rural India', te: 'గ్రామీణ భారతదేశం' },
    eligibility: {
      en: 'Determined strictly by official SECC/Awaas+ verified lists; check pmayg.nic.in.',
      te: 'అధికారిక SECC / Awaas+ జాబితా ప్రకారం మాత్రమే నిర్ధారించబడుతుంది.',
    },
    eligibilityTags: ['household', 'st'],
    benefits: {
      en: 'Check current unit assistance & installment guidelines strictly on pmayg.nic.in.',
      te: 'తాజా సహాయ మొత్తాలను pmayg.nic.in లోనే సరిచూడండి.',
    },
    requiredDocs: [
      {
        en: 'Official household verification through Gram Panchayat / MPDO',
        te: 'గ్రామ పంచాయతీ / MPDO ద్వారా కుటుంబ ధృవీకరణ',
      },
    ],
    applicationProcess: {
      en: 'Check beneficiary list & progress on pmayg.nic.in or contact Gram Panchayat / MPDO.',
      te: 'pmayg.nic.in లో స్థితిని చూడండి లేదా MPDO ను సంప్రదించండి.',
    },
    officialUrl: 'https://pmayg.nic.in',
    status: 'active',
    keywords: ['housing', 'pmay-g', 'rural', 'house'],
    sourceReferences: [
      {
        title: 'PMAY-G Official Portal',
        url: 'https://pmayg.nic.in',
        publisher: 'Ministry of Rural Development',
      },
    ],
  },
  {
    slug: 'jal-jeevan-mission-water',
    title: {
      en: 'Jal Jeevan Mission (Har Ghar Jal) — Rural Tap Water',
      te: 'జల్ జీవన్ మిషన్ (హర్ ఘర్ జల్) — గ్రామీణ తాగునీరు',
    },
    category: 'drinking_water',
    department: 'Dept. of Drinking Water & Sanitation / RWS&S AP',
    objective: {
      en: 'Aims to provide safe Functional Household Tap Connections (FHTC) and sustainable community water infrastructure in rural areas.',
      te: 'గ్రామీణ ఇళ్లకు సురక్షిత నల్లా నీటి కనెక్షన్లు మరియు స్థిరమైన తాగునీటి వసతుల కల్పన.',
    },
    targetBeneficiaries: { en: 'Rural habitations & households', te: 'గ్రామీణ ఆవాసాలు & కుటుంబాలు' },
    geographicApplicability: { en: 'Rural India (incl. Salugu GP)', te: 'గ్రామీణ భారతదేశం' },
    eligibility: {
      en: 'Implemented village/habitation-wide through RWS&S and Village Water & Sanitation Committee (VWSC).',
      te: 'RWS&S మరియు గ్రామ నీటి కమిటీ (VWSC) ద్వారా అమలు చేయబడుతుంది.',
    },
    eligibilityTags: ['household', 'st'],
    benefits: {
      en: 'Check public village-level progress on jaljeevanmission.gov.in.',
      te: 'గ్రామ స్థాయి పురోగతిని jaljeevanmission.gov.in లో పరిశీలించండి.',
    },
    requiredDocs: [
      {
        en: 'Report local supply issues to Gram Panchayat or internal /grievances tracker',
        te: 'తాగునీటి సమస్యలను గ్రామ పంచాయతీలో తెలియజేయండి',
      },
    ],
    applicationProcess: {
      en: 'Public mission; monitor via jaljeevanmission.gov.in or coordinate with VWSC / Gram Sabha.',
      te: 'jaljeevanmission.gov.in లేదా గ్రామ సభ / VWSC ద్వారా తెలుసుకోండి.',
    },
    officialUrl: 'https://jaljeevanmission.gov.in',
    status: 'active',
    keywords: ['water', 'jjm', 'har-ghar-jal', 'tap'],
    sourceReferences: [
      {
        title: 'Jal Jeevan Mission Portal',
        url: 'https://jaljeevanmission.gov.in',
        publisher: 'Ministry of Jal Shakti',
      },
    ],
  },
  {
    slug: 'swachh-bharat-mission-grameen',
    title: {
      en: 'Swachh Bharat Mission (Grameen) — Sanitation & Waste Management',
      te: 'స్వచ్ఛ భారత్ మిషన్ (గ్రామీణ) — పారిశుధ్యం & వ్యర్థ నిర్వహణ',
    },
    category: 'sanitation',
    department: 'Dept. of Drinking Water & Sanitation / AP Panchayati Raj',
    objective: {
      en: 'Supports household/community sanitation, ODF sustainability, and solid & liquid waste management in Gram Panchayats.',
      te: 'వ్యక్తిగత/సామాజిక మరుగుదొడ్లు మరియు ఘన, ద్రవ వ్యర్థాల నిర్వహణ ద్వారా పరిశుభ్ర గ్రామం.',
    },
    targetBeneficiaries: {
      en: 'Eligible rural households & Gram Panchayats',
      te: 'అర్హులైన గ్రామీణ కుటుంబాలు & పంచాయతీలు',
    },
    geographicApplicability: { en: 'Rural India', te: 'గ్రామీణ భారతదేశం' },
    eligibility: {
      en: 'Verify IHHL eligibility and current guidelines via swachhbharatmission.ddws.gov.in or GP Office.',
      te: 'తాజా అర్హత నియమాలను అధికారిక పోర్టల్ లేదా పంచాయతీ కార్యాలయంలో సరిచూడండి.',
    },
    eligibilityTags: ['household', 'st'],
    benefits: {
      en: 'Check current sanitation support rules on swachhbharatmission.ddws.gov.in.',
      te: 'తాజా పారిశుధ్య నిబంధనలను swachhbharatmission.ddws.gov.in లో చూడండి.',
    },
    requiredDocs: [
      { en: 'Verification through Gram Panchayat / Sachivalayam', te: 'గ్రామ పంచాయతీ / సచివాలయ ధృవీకరణ' },
    ],
    applicationProcess: {
      en: 'Apply or verify village progress via swachhbharatmission.ddws.gov.in / Gram Panchayat.',
      te: 'swachhbharatmission.ddws.gov.in లేదా గ్రామ పంచాయతీ ద్వారా సంప్రదించండి.',
    },
    officialUrl: 'https://swachhbharatmission.ddws.gov.in',
    status: 'active',
    keywords: ['sanitation', 'sbm', 'odf', 'waste', 'cleanliness'],
    sourceReferences: [
      {
        title: 'SBM-G Official Portal',
        url: 'https://swachhbharatmission.ddws.gov.in',
        publisher: 'Ministry of Jal Shakti',
      },
    ],
  },
  {
    slug: 'ap-epds-food-security',
    title: {
      en: 'Food Security, Ration Card & PDS Services (AP EPDS)',
      te: 'ఆహార భద్రత, రేషన్ కార్డ్ & PDS సేవలు (AP EPDS)',
    },
    category: 'social_security',
    department: 'AP Civil Supplies & Consumer Affairs / MoCAFP&D',
    objective: {
      en: 'Digital Public Distribution System (PDS) for ration card status, Fair Price Shop allocations, and family food-security entitlements.',
      te: 'రేషన్ కార్డ్ స్థితి, చౌక ధరల దుకాణం (FPS) కేటాయింపులు మరియు ఆహార భద్రత సేవలు.',
    },
    targetBeneficiaries: {
      en: 'Eligible households holding ration cards',
      te: 'అర్హులైన రేషన్ కార్డు కుటుంబాలు',
    },
    geographicApplicability: { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
    eligibility: {
      en: 'Verify card status, e-KYC, and family member updates on epdsap.ap.gov.in or Sachivalayam.',
      te: 'కార్డు స్థితి మరియు e-KYC వివరాలను epdsap.ap.gov.in లేదా సచివాలయంలో తనిఖీ చేయండి.',
    },
    eligibilityTags: ['household', 'st', 'senior', 'woman'],
    benefits: {
      en: 'Check current commodity allocations directly at your Fair Price Shop or epdsap.ap.gov.in.',
      te: 'తాజా సరుకుల కేటాయింపులను epdsap.ap.gov.in లేదా రేషన్ షాపులో చూడండి.',
    },
    requiredDocs: [
      {
        en: 'Existing ration card / household verification via Sachivalayam',
        te: 'రేషన్ కార్డు / సచివాలయ ధృవీకరణ',
      },
    ],
    applicationProcess: {
      en: 'Manage requests via Grama/Ward Sachivalayam or check status on epdsap.ap.gov.in.',
      te: 'గ్రామ/వార్డు సచివాలయం లేదా epdsap.ap.gov.in ద్వారా తెలుసుకోండి.',
    },
    officialUrl: 'https://epdsap.ap.gov.in',
    status: 'active',
    keywords: ['ration', 'epds', 'food-security', 'pds', 'social-security'],
    sourceReferences: [
      {
        title: 'AP EPDS Portal',
        url: 'https://epdsap.ap.gov.in',
        publisher: 'Govt. of Andhra Pradesh',
      },
    ],
  },
];
