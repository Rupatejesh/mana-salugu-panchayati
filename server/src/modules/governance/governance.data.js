/**
 * Structured, bilingual institutional reference data (Phase 10).
 * Strictly avoids fabricating personal names, phone numbers, emails, project budgets, or official seals.
 * Unknown personnel & local contact details remain explicitly `pending_verification`.
 */

export const GOVERNANCE_DIRECTORY = [
  {
    id: 'gram-sabha',
    level: 1,
    role: { en: 'Gram Sabha', te: 'గ్రామ సభ' },
    jurisdiction: { en: 'Village / Habitation Voters', te: 'గ్రామం / ఆవాస ఓటర్లందరూ' },
    responsibilities: {
      en: 'Statutory participatory forum under PESA 1996 (in Fifth Schedule Areas) & AP PESA Rules 2011: approves plans, identifies beneficiaries, safeguards customs & MFP, reviews social audits.',
      te: 'పేసా 1996 & ఏపీ పేసా రూల్స్ 2011 ప్రకారం గ్రామంలోని అందరు ఓటర్ల వేదిక: ప్రణాళికల ఆమోదం, లబ్ధిదారుల ఎంపిక, సంప్రదాయాల రక్షణ, MFP మరియు సామాజిక తనిఖీ సమీక్ష.',
    },
    escalationRoute: {
      en: 'Raise community items in formal Gram Sabha meetings.',
      te: 'అధికారిక గ్రామ సభ సమావేశాలలో సమాజ సమస్యలను ప్రస్తావించండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'gram-panchayat',
    level: 2,
    role: { en: 'Gram Panchayat (Salugu)', te: 'గ్రామ పంచాయతీ (సలుగు)' },
    jurisdiction: {
      en: 'Salugu GP (initial 18 wards planned — pending official verification)',
      te: 'సలుగు గ్రామ పంచాయతీ (18 వార్డులు అంచనా — అధికారిక ధృవీకరణ పెండింగ్)',
    },
    responsibilities: {
      en: 'Executive elected local body implementing approved civic works, sanitation, drinking water, streetlights, and GPDP plans.',
      te: 'ఆమోదిత అభివృద్ధి పనులు, పారిశుధ్యం, తాగునీరు, వీధి దీపాలు మరియు GPDP ప్రణాళికలను అమలు చేసే ఎన్నుకోబడిన సంస్థ.',
    },
    escalationRoute: {
      en: 'Approach Panchayat Secretary / Ward Member or file internal notice on SALUGU 360°.',
      te: 'పంచాయతీ కార్యదర్శి / వార్డు సభ్యుడిని సంప్రదించండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'sarpanch',
    level: 3,
    role: { en: 'Sarpanch & Upa-Sarpanch', te: 'సర్పంచ్ & ఉప-సర్పంచ్' },
    jurisdiction: { en: 'Salugu Gram Panchayat', te: 'సలుగు గ్రామ పంచాయతీ' },
    responsibilities: {
      en: 'Presiding elected head and deputy overseeing Panchayat meetings, civic coordination, and Gram Sabha resolutions.',
      te: 'పంచాయతీ సమావేశాలకు అధ్యక్షత, పౌర సమన్వయం మరియు గ్రామ సభ తీర్మానాల పర్యవేక్షణ.',
    },
    escalationRoute: {
      en: 'Submit formal representation at Gram Panchayat office.',
      te: 'గ్రామ పంచాయతీ కార్యాలయంలో వ్రాతపూర్వక వినతిపత్రం సమర్పించండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'ward-representatives',
    level: 4,
    role: { en: 'Ward Representatives', te: 'వార్డు ప్రతినిధులు' },
    jurisdiction: { en: 'Respective Wards (see /wards)', te: 'సంబంధిత వార్డులు (/wards చూడండి)' },
    responsibilities: {
      en: 'Represent ward residents, escalate drinking water/road/streetlight issues, and collect ward-level GPDP needs.',
      te: 'వార్డు ప్రజల తరఫున తాగునీరు/రోడ్లు/వీధి దీపాల సమస్యలను ముందుకు తీసుకెళ్లడం మరియు వార్డు అవసరాలను నమోదు చేయడం.',
    },
    escalationRoute: {
      en: 'Visit Ward Directory (/wards) or Panchayat office.',
      te: 'వార్డు డైరెక్టరీ (/wards) లేదా పంచాయతీ కార్యాలయాన్ని సంప్రదించండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'panchayat-secretary',
    level: 5,
    role: { en: 'Panchayat Secretary', te: 'పంచాయతీ కార్యదర్శి' },
    jurisdiction: { en: 'Salugu GP Administration', te: 'సలుగు గ్రామ పంచాయతీ పరిపాలన' },
    responsibilities: {
      en: 'Maintains official records, meeting notices, minutes, financial ledgers, citizen services, and designated public information.',
      te: 'అధికారిక రికార్డులు, సమావేశ నోటీసులు, మినిట్స్, ఆర్థిక పుస్తకాలు మరియు పౌర సేవల నిర్వహణ.',
    },
    escalationRoute: {
      en: 'Primary administrative desk at Village Secretariat / GP Office.',
      te: 'గ్రామ సచివాలయం / పంచాయతీ కార్యాలయంలో ప్రధాన పరిపాలనా అధికారి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'mandal-admin',
    level: 6,
    role: { en: 'Mandal Administration (MPDO / Tahsildar)', te: 'మండల పరిపాలన (MPDO / తహశీల్దార్)' },
    jurisdiction: {
      en: 'Paderu Mandal (pending official verification)',
      te: 'పాడేరు మండలం (అధికారిక ధృవీకరణ పెండింగ్)',
    },
    responsibilities: {
      en: 'Supervises Gram Panchayats, MGNREGA execution, GPDP convergence, revenue records, and statutory certificates.',
      te: 'గ్రామ పంచాయతీల పర్యవేక్షణ, MGNREGA పనులు, రెవెన్యూ రికార్డులు మరియు ధృవపత్రాలు.',
    },
    escalationRoute: {
      en: 'Escalate unresolved Panchayat issues to MPDO / Tahsildar office.',
      te: 'పంచాయతీ స్థాయిలో పరిష్కారం కాని సమస్యలను MPDO / తహశీల్దార్ దృష్టికి తీసుకెళ్లండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'itda-paderu',
    level: 7,
    role: { en: 'ITDA Paderu (Project Officer)', te: 'ITDA పాడేరు (ప్రాజెక్ట్ అధికారి)' },
    jurisdiction: { en: 'Alluri Sitharama Raju Scheduled Area', te: 'అల్లూరి సీతారామరాజు షెడ్యూల్డ్ ప్రాంతం' },
    responsibilities: {
      en: 'Integrated Tribal Development Agency coordinating tribal education, health, livelihoods, infrastructure, and protective welfare convergence.',
      te: 'గిరిజన విద్య, ఆరోగ్యం, జీవనోపాధులు, మౌలిక వసతులు మరియు సంక్షేమ కార్యక్రమాల సమన్వయం.',
    },
    escalationRoute: {
      en: 'Submit formal grievance at ITDA Paderu official office.',
      te: 'ITDA పాడేరు అధికారిక కార్యాలయంలో వినతిపత్రం సమర్పించండి.',
    },
    contactStatus: 'pending_verification',
    officialContact: {
      website: 'https://itdapaderu.com',
      note: 'Verify current office phone numbers directly on official site before calling.',
    },
  },
  {
    id: 'district-admin',
    level: 8,
    role: { en: 'District Collector / Agent to Government', te: 'జిల్లా కలెక్టర్ / ఏజెంట్ టు గవర్నమెంట్' },
    jurisdiction: { en: 'Alluri Sitharama Raju District', te: 'అల్లూరి సీతారామరాజు జిల్లా' },
    responsibilities: {
      en: 'District executive head; statutory authority in Agency/Fifth Schedule land protection, DLC (Forest Rights), and disaster response.',
      te: 'జిల్లా స్థాయి ఉన్నతాధికారి; షెడ్యూల్డ్ భూ రక్షణ, DLC (అటవీ హక్కులు) మరియు విపత్తు నిర్వహణ బాధ్యతలు.',
    },
    escalationRoute: {
      en: 'Official district grievance mechanism & Collectorate office (emergency: 112).',
      te: 'అధికారిక జిల్లా ఫిర్యాదుల వేదిక మరియు కలెక్టరేట్ (అత్యవసరం: 112).',
    },
    contactStatus: 'pending_verification',
    officialContact: null,
  },
  {
    id: 'tribal-welfare',
    level: 9,
    role: { en: 'Tribal Welfare Dept & NCST', te: 'గిరిజన సంక్షేమ శాఖ & NCST' },
    jurisdiction: { en: 'State & National Level', te: 'రాష్ట్ర & జాతీయ స్థాయి' },
    responsibilities: {
      en: 'Oversees tribal welfare policies, scholarships, protective safeguards, and Article 338A constitutional monitoring (NCST).',
      te: 'గిరిజన సంక్షేమ విధానాలు, స్కాలర్‌షిప్‌లు మరియు ఆర్టికల్ 338A కింద రాజ్యాంగ పర్యవేక్షణ (NCST).',
    },
    escalationRoute: {
      en: 'Official portals: tribal.nic.in · ncst.nic.in · Free Legal Aid: 15100',
      te: 'అధికారిక పోర్టళ్లు: tribal.nic.in · ncst.nic.in · ఉచిత న్యాయ సహాయం: 15100',
    },
    contactStatus: 'verified',
    officialContact: {
      website: 'https://ncst.nic.in',
      helpline: '15100',
    },
  },
];

export const GPDP_PRIORITIES = [
  {
    key: 'water',
    label: { en: 'Drinking Water', te: 'తాగునీరు' },
    desc: {
      en: 'Safe water points, handpump upkeep, piped supply coverage across habitations.',
      te: 'అన్ని ఆవాసాలకు సురక్షిత తాగునీరు మరియు పంపుల నిర్వహణ.',
    },
  },
  {
    key: 'roads',
    label: { en: 'Roads & Connectivity', te: 'రోడ్లు & రవాణా' },
    desc: {
      en: 'All-weather hamlet roads, drainage, bridges, and safe access.',
      te: 'ఆవాస గ్రామాలకు అన్ని కాలాల్లో అనుకూలమైన రోడ్లు & డ్రైనేజీ.',
    },
  },
  {
    key: 'sanitation',
    label: { en: 'Sanitation & Waste', te: 'పారిశుధ్యం' },
    desc: {
      en: 'Clean village drives, waste collection, drainage upkeep, public toilets.',
      te: 'గ్రామ పరిశుభ్రత, చెత్త సేకరణ మరియు మురుగునీటి పారుదల.',
    },
  },
  {
    key: 'education',
    label: { en: 'Education', te: 'విద్య' },
    desc: {
      en: 'Schools, anganwadis, safe drinking water in classrooms, SMC participation.',
      te: 'పాఠశాలలు, అంగన్‌వాడీలు మరియు SMC భాగస్వామ్యం.',
    },
  },
  {
    key: 'health',
    label: { en: 'Healthcare & Nutrition', te: 'ఆరోగ్యం & పోషకాహారం' },
    desc: {
      en: 'PHC outreach, maternal/child nutrition, seasonal disease prevention, sickle cell awareness.',
      te: 'ప్రాథమిక ఆరోగ్య సేవలు, తల్లీ-బిడ్డ పోషకాహారం మరియు వ్యాధుల నివారణ.',
    },
  },
  {
    key: 'agriculture_livelihoods',
    label: { en: 'Agriculture & Livelihoods', te: 'వ్యవసాయం & జీవనోపాధులు' },
    desc: {
      en: 'Millet, coffee, horticulture, organic farming, and minor forest produce (MFP).',
      te: 'చిరుధాన్యాలు, కాఫీ, ఉద్యానవనాలు మరియు చిన్నతరహా అటవీ ఉత్పత్తులు (MFP).',
    },
  },
  {
    key: 'women_child',
    label: { en: 'Women & Child Development', te: 'మహిళలు & పిల్లల అభివృద్ధి' },
    desc: {
      en: 'SHGs, safe community spaces, nutrition programs, and child protection.',
      te: 'స్వయం సహాయక సంఘాలు (SHG), పోషకాహారం మరియు బాలల రక్షణ.',
    },
  },
  {
    key: 'tribal_welfare',
    label: { en: 'Tribal Welfare & Rights', te: 'గిరిజన సంక్షేమం & హక్కులు' },
    desc: {
      en: 'PESA awareness, forest rights coordination, land protection awareness.',
      te: 'పేసా అవగాహన, అటవీ హక్కులు మరియు భూ రక్షణ చైతన్యం.',
    },
  },
  {
    key: 'youth_employment',
    label: { en: 'Youth & Skill Development', te: 'యువత & నైపుణ్యాభివృద్ధి' },
    desc: {
      en: 'Sports spaces, digital literacy, job guidance, and entrepreneurship.',
      te: 'క్రీడా మైదానాలు, డిజిటల్ అక్షరాస్యత మరియు ఉపాధి మార్గదర్శనం.',
    },
  },
  {
    key: 'environment',
    label: { en: 'Environment & Forests', te: 'పర్యావరణం & అడవులు' },
    desc: {
      en: 'Watershed conservation, plantation drives, and sacred grove protection.',
      te: 'జల సంరక్షణ, మొక్కల పెంపకం మరియు అటవీ రక్షణ.',
    },
  },
  {
    key: 'governance',
    label: { en: 'Public Transparency', te: 'ప్రజా పారదర్శకత' },
    desc: {
      en: 'Timely Gram Sabha notices, approved minutes, social audits, and public notice boards.',
      te: 'గ్రామ సభ నోటీసులు, మినిట్స్, సామాజిక తనిఖీలు మరియు పారదర్శకత.',
    },
  },
  {
    key: 'other',
    label: { en: 'Community Heritage & Culture', te: 'సమాజ వారసత్వం & సంస్కృతి' },
    desc: {
      en: 'Community halls, traditional festivals, and respectful cultural preservation.',
      te: 'సామాజిక భవనాలు, సాంప్రదాయ పండుగలు మరియు సంస్కృతి పరిరక్షణ.',
    },
  },
];

export const SOCIAL_AUDIT_STEPS = [
  {
    step: 1,
    title: { en: 'Public Disclosure of Work Records', te: 'పనుల రికార్డుల బహిరంగ ప్రకటన' },
    desc: {
      en: 'Approved estimates, muster rolls, and expenditure summaries are placed before the public (never fabricating unofficial figures).',
      te: 'ఆమోదిత అంచనాలు, మస్టర్ రోల్స్ మరియు ఖర్చు వివరాలు ప్రజల ముందు ఉంచబడతాయి.',
    },
  },
  {
    step: 2,
    title: { en: 'Field Verification & Community Check', te: 'క్షేత్ర స్థాయి పరిశీలన' },
    desc: {
      en: 'Verify actual physical works and beneficiary entitlements jointly with local residents.',
      te: 'స్థానిక ప్రజలతో కలిసి పనుల నాణ్యత మరియు లబ్ధిదారుల వివరాలను పరిశీలించడం.',
    },
  },
  {
    step: 3,
    title: { en: 'Gram Sabha Social Audit Hearing', te: 'గ్రామ సభలో సామాజిక తనిఖీ' },
    desc: {
      en: 'Findings are read out publicly in the Gram Sabha for open questioning and recorded feedback.',
      te: 'తనిఖీ అంశాలను గ్రామ సభలో బహిరంగంగా చదివి ప్రజల ప్రశ్నలకు సమాధానం ఇవ్వడం.',
    },
  },
  {
    step: 4,
    title: { en: 'Action-Taken Report & RTI Access', te: 'చర్యల నివేదిక & సమాచార హక్కు (RTI)' },
    desc: {
      en: 'Track official action-taken reports. Citizens can also seek public records from the designated PIO under the RTI Act, 2005.',
      te: 'అధికారిక చర్యల నివేదికను పరిశీలించవచ్చు మరియు RTI చట్టం 2005 కింద PIO నుండి రికార్డులు కోరవచ్చు.',
    },
  },
];
