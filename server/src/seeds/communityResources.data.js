/**
 * Bilingual Tribal Community Development Knowledge Resources — SALUGU 360° (Phase 13)
 * 21 curated educational awareness resources across all 7 domains (3 per domain).
 * ZERO fabricated local schools, PHCs, doctors, hospitals, prices, fees, vacancies, or contacts!
 * Every record stays honestly flagged `pending_verification` until domain-specialist review.
 */
export const COMMUNITY_RESOURCES_SEED = [
  // === 1. EDUCATION ===
  {
    slug: 'tribal-residential-ashram-emrs-education',
    domain: 'education',
    subCategory: 'residential_schools',
    resourceType: 'awareness_guide',
    title: {
      en: 'Tribal Residential Schools, Ashram Schools & EMRS Overview',
      te: 'గిరిజన గురుకుల పాఠశాలలు, ఆశ్రమ పాఠశాలలు & EMRS అవగాహన',
    },
    summary: {
      en: 'National and Andhra Pradesh residential education pathways for Scheduled Tribe students, including Eklavya Model Residential Schools (EMRS).',
      te: 'షెడ్యూల్డ్ తెగల విద్యార్థుల కోసం ఏకలవ్య మోడల్ (EMRS), గురుకుల మరియు ఆశ్రమ పాఠశాలల విద్యా మార్గాలు.',
    },
    details: {
      en: 'Always verify current academic-year admission rules, eligibility, seats, and calendars exclusively on nests.tribal.gov.in (EMRS), tribal.nic.in, or official ITDA/AP Tribal Welfare notifications.',
      te: 'ప్రవేశ నిబంధనలు, సీట్లు మరియు తేదీలను ఎల్లప్పుడూ nests.tribal.gov.in, tribal.nic.in లేదా అధికారిక ITDA ప్రకటనలలోనే సరిచూడండి.',
    },
    highlights: [
      {
        en: 'Free/supported residential schooling pathways subject to official criteria',
        te: 'అధికారిక అర్హత ప్రకారం గురుకుల విద్యా వసతులు',
      },
      { en: 'Digital learning portals: DIKSHA & SWAYAM', te: 'డిజిటల్ లెర్నింగ్ పోర్టళ్లు: DIKSHA & SWAYAM' },
    ],
    officialUrl: 'https://nests.tribal.gov.in',
    relatedSchemeSlugs: ['ap-st-education-hostels', 'jnanabhumi-nsp-st-scholarships'],
    sourceReferences: [
      {
        title: 'NESTS (EMRS)',
        url: 'https://nests.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
      { title: 'DIKSHA Portal', url: 'https://diksha.gov.in', publisher: 'Ministry of Education' },
    ],
  },
  {
    slug: 'st-scholarships-higher-education-guide',
    domain: 'education',
    subCategory: 'scholarships',
    resourceType: 'official_portal',
    title: {
      en: 'Pre-Matric, Post-Matric & Higher Education Scholarships (Jnanabhumi / NSP)',
      te: 'ప్రీ-మెట్రిక్, పోస్ట్-మెట్రిక్ & ఉన్నత విద్యా స్కాలర్‌షిప్‌లు (జ్ఞానభూమి / NSP)',
    },
    summary: {
      en: 'Checklist and official portal links for Intermediate, ITI, Polytechnic, UG, PG, and distance education scholarship guidance.',
      te: 'ఇంటర్మీడియట్, ITI, పాలిటెక్నిక్, డిగ్రీ, PG మరియు దూరవిద్య స్కాలర్‌షిప్‌లకు అధికారిక మార్గదర్శిని.',
    },
    details: {
      en: 'Verify current income limits, attendance norms, and opening/closing dates strictly on jnanabhumi.ap.gov.in and scholarships.gov.in. Never pay unauthorized agents.',
      te: 'ఆదాయ పరిమితులు, హాజరు మరియు గడువు తేదీలను అధికారిక పోర్టళ్లలోనే ధృవీకరించుకోండి.',
    },
    officialUrl: 'https://scholarships.gov.in',
    relatedSchemeSlugs: ['jnanabhumi-nsp-st-scholarships'],
    sourceReferences: [
      {
        title: 'National Scholarship Portal',
        url: 'https://scholarships.gov.in',
        publisher: 'Govt. of India',
      },
      {
        title: 'AP Jnanabhumi',
        url: 'https://jnanabhumi.ap.gov.in',
        publisher: 'Govt. of Andhra Pradesh',
      },
    ],
  },
  {
    slug: 'digital-literacy-adult-education',
    domain: 'education',
    subCategory: 'literacy',
    resourceType: 'roadmap',
    title: {
      en: 'Digital Literacy, Dropout Prevention & Free Open Learning (SWAYAM / DIKSHA)',
      te: 'డిజిటల్ అక్షరాస్యత, డ్రాపౌట్ నివారణ & ఉచిత ఆన్‌లైన్ విద్య (SWAYAM / DIKSHA)',
    },
    summary: {
      en: 'Free government-backed study platforms for school students, parents, adult learners, and teachers.',
      te: 'విద్యార్థులు, తల్లిదండ్రులు మరియు పెద్దల కోసం ఉచిత ప్రభుత్వ డిజిటల్ విద్యా వేదికలు.',
    },
    officialUrl: 'https://swayam.gov.in',
    sourceReferences: [
      { title: 'SWAYAM', url: 'https://swayam.gov.in', publisher: 'Ministry of Education' },
      { title: 'DIKSHA', url: 'https://diksha.gov.in', publisher: 'Ministry of Education' },
    ],
  },

  // === 2. YOUTH & COMPETITIVE EXAMS ===
  {
    slug: 'upsc-appsc-ssc-exam-portals',
    domain: 'youth',
    subCategory: 'competitive_exams',
    resourceType: 'official_portal',
    title: {
      en: 'UPSC, APPSC, SSC, Banking, Railway & Police Exam Portals',
      te: 'UPSC, APPSC, SSC, బ్యాంకింగ్, రైల్వే & పోలీస్ పరీక్షల అధికారిక పోర్టళ్లు',
    },
    summary: {
      en: 'Direct official portals for authentic notifications and syllabus — verify all dates and vacancies strictly on official sites.',
      te: 'అధికారిక ప్రకటనలు మరియు సిలబస్ కోసం నేరుగా ప్రభుత్వ పరీక్షా పోర్టళ్లు మాత్రమే ఉపయోగించండి.',
    },
    details: {
      en: 'Educational guidance only — SALUGU 360° never announces unverified vacancies, fees, or deadlines. Beware of fraudulent job offers demanding payment.',
      te: 'ఇది కేవలం మార్గదర్శనం మాత్రమే — డబ్బు అడిగే నకిలీ ఉద్యోగ ప్రకటనలతో జాగ్రత్తగా ఉండండి.',
    },
    officialUrl: 'https://www.upsc.gov.in',
    sourceReferences: [
      { title: 'UPSC Official', url: 'https://www.upsc.gov.in', publisher: 'UPSC' },
      { title: 'APPSC Official', url: 'https://psc.ap.gov.in', publisher: 'APPSC' },
      { title: 'SSC Official', url: 'https://ssc.gov.in', publisher: 'Staff Selection Commission' },
    ],
  },
  {
    slug: 'mern-python-ai-learning-roadmap',
    domain: 'youth',
    subCategory: 'tech_skills',
    resourceType: 'roadmap',
    title: {
      en: 'Beginner Roadmap: Computer Basics, Python, JavaScript, MERN Stack & AI',
      te: 'ప్రారంభ మార్గదర్శిని: కంప్యూటర్ బేసిక్స్, Python, JavaScript, MERN Stack & AI',
    },
    summary: {
      en: 'Structured self-paced path from digital fundamentals to full-stack web engineering, AI/ML literacy, freelancing, and resume/interview readiness.',
      te: 'డిజిటల్ ప్రాథమికాల నుండి ఫుల్-స్టాక్ వెబ్ డెవలప్‌మెంట్, AI/ML, ఫ్రీలాన్సింగ్ మరియు ఇంటర్వ్యూ సిద్ధత వరకు మార్గదర్శనం.',
    },
    highlights: [
      {
        en: 'Step 1: Computer basics, typing, email & digital safety',
        te: 'దశ 1: కంప్యూటర్ బేసిక్స్, ఇమెయిల్ & డిజిటల్ భద్రత',
      },
      {
        en: 'Step 2: HTML, CSS, JavaScript & Git fundamentals',
        te: 'దశ 2: HTML, CSS, JavaScript & Git',
      },
      {
        en: 'Step 3: React, Node.js, Express, MongoDB (MERN Stack)',
        te: 'దశ 3: React, Node.js, Express, MongoDB (MERN Stack)',
      },
      {
        en: 'Step 4: Python basics, AI/Generative AI literacy & real portfolio projects',
        te: 'దశ 4: Python, AI అవగాహన & ప్రాజెక్టులు',
      },
    ],
    officialUrl: 'https://www.skillindiadigital.gov.in',
    relatedSchemeSlugs: ['apssdc-youth-skills'],
    sourceReferences: [
      {
        title: 'Skill India Digital Hub',
        url: 'https://www.skillindiadigital.gov.in',
        publisher: 'MSDE',
      },
      { title: 'APSSDC', url: 'https://apssdc.in', publisher: 'Govt. of Andhra Pradesh' },
    ],
  },
  {
    slug: 'skill-development-career-readiness',
    domain: 'youth',
    subCategory: 'skills',
    resourceType: 'awareness_guide',
    title: {
      en: 'Skill Development, Resume & Interview Preparation (Skill India & APSSDC)',
      te: 'నైపుణ్యాభివృద్ధి, రెజ్యూమ్ & ఇంటర్వ్యూ సిద్ధత (Skill India & APSSDC)',
    },
    summary: {
      en: 'Verified government training hubs supporting certification, digital careers, and ITDA-linked youth opportunities.',
      te: 'ధృవపత్ర శిక్షణ మరియు ఉపాధి కోసం అధికారిక ప్రభుత్వ నైపుణ్య కేంద్రాలు.',
    },
    officialUrl: 'https://apssdc.in',
    relatedSchemeSlugs: ['apssdc-youth-skills', 'pm-vishwakarma-udyam-entrepreneurship'],
    sourceReferences: [
      { title: 'APSSDC', url: 'https://apssdc.in', publisher: 'Govt. of Andhra Pradesh' },
    ],
  },

  // === 3. AGRICULTURE ===
  {
    slug: 'asr-coffee-pepper-cultivation-guide',
    domain: 'agriculture',
    subCategory: 'hill_crops',
    resourceType: 'awareness_guide',
    title: {
      en: 'Shade-Grown Coffee & Black Pepper Cultivation Awareness (ASR Region)',
      te: 'నీడ కాఫీ & మిరియాల సాగు అవగాహన (అల్లూరి సీతారామరాజు ప్రాంతం)',
    },
    summary: {
      en: 'General educational information on sustainable coffee, intercropped pepper, shade management, and soil moisture conservation.',
      te: 'స్థిరమైన కాఫీ, అంతర పంటగా మిరియాలు, నీడ నిర్వహణ మరియు నేల తేమ సంరక్షణపై అవగాహన.',
    },
    details: {
      en: 'Always consult the Coffee Board of India (coffeeboard.gov.in) or Mandal Horticulture Officer for crop-specific advisories. No pesticide doses, yields, or live prices are listed here.',
      te: 'పంట-నిర్దిష్ట సలహాలకు కాఫీ బోర్డు లేదా ఉద్యానవన అధికారిని సంప్రదించండి. ధరలు లేదా రసాయన మోతాదులు ఇక్కడ ఇవ్వబడవు.',
    },
    officialUrl: 'https://coffeeboard.gov.in',
    relatedSchemeSlugs: ['tribal-coffee-horticulture-support', 'pm-kisan-pmfby-agriculture'],
    sourceReferences: [
      {
        title: 'Coffee Board of India',
        url: 'https://coffeeboard.gov.in',
        publisher: 'Ministry of Commerce & Industry',
      },
    ],
  },
  {
    slug: 'millets-turmeric-ginger-organic',
    domain: 'agriculture',
    subCategory: 'organic_farming',
    resourceType: 'awareness_guide',
    title: {
      en: 'Millets, Turmeric, Ginger, Organic & Natural Farming Practices',
      te: 'చిరుధాన్యాలు, పసుపు, అల్లం, సేంద్రీయ & ప్రకృతి వ్యవసాయం',
    },
    summary: {
      en: 'Awareness on traditional hill millets, soil/water conservation, agroforestry, and natural farming supported by ICAR & Agriculture Dept.',
      te: 'సాంప్రదాయ చిరుధాన్యాలు, నేల-నీటి సంరక్షణ, వ్యవసాయ-అటవీ సాగు మరియు ప్రకృతి వ్యవసాయంపై అవగాహన.',
    },
    officialUrl: 'https://icar.org.in',
    relatedSchemeSlugs: ['pm-kisan-pmfby-agriculture', 'tribal-coffee-horticulture-support'],
    sourceReferences: [
      { title: 'ICAR Official', url: 'https://icar.org.in', publisher: 'ICAR' },
      {
        title: 'Dept. of Agriculture',
        url: 'https://agricoop.nic.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'mfp-honey-bamboo-livelihoods',
    domain: 'agriculture',
    subCategory: 'forest_produce',
    resourceType: 'awareness_guide',
    title: {
      en: 'Minor Forest Produce (MFP), Honey, Bamboo & FPO Collectives',
      te: 'చిన్నతరహా అటవీ ఉత్పత్తులు (MFP), తేనె, వెదురు & రైతు ఉత్పత్తిదారుల సంఘాలు (FPO)',
    },
    summary: {
      en: 'Sustainable value addition, cooperative marketing, and TRIFED Van Dhan Vikas pathways for tribal producers.',
      te: 'గిరిజన ఉత్పత్తిదారుల కోసం విలువ ఆధారిత ప్రాసెసింగ్, సహకార మార్కెటింగ్ మరియు వన్ ధన్ వికాస్ మార్గాలు.',
    },
    officialUrl: 'https://trifed.tribal.gov.in',
    relatedSchemeSlugs: ['van-dhan-trifed-mfp'],
    sourceReferences: [
      {
        title: 'TRIFED',
        url: 'https://trifed.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
    ],
  },

  // === 4. LIVELIHOODS & TRIBAL ECONOMY ===
  {
    slug: 'coffee-millet-mfp-value-chains',
    domain: 'livelihoods',
    subCategory: 'value_chains',
    resourceType: 'awareness_guide',
    title: {
      en: 'Coffee, Millet & Forest Produce Value Addition, Packaging & Marketing',
      te: 'కాఫీ, చిరుధాన్యాలు & అటవీ ఉత్పత్తుల విలువ ఆధారిత మార్కెటింగ్',
    },
    summary: {
      en: 'Educational guide on turning raw harvests into packaged goods, bamboo crafts, handicrafts, and community tourism livelihoods.',
      te: 'ముడి పంటలను ప్యాకేజింగ్, వెదురు/హస్తకళలు మరియు గ్రామీణ పర్యాటక జీవనోపాధులుగా మార్చుకునే అవగాహన.',
    },
    officialUrl: 'https://trifed.tribal.gov.in',
    relatedSchemeSlugs: ['van-dhan-trifed-mfp', 'tribal-coffee-horticulture-support'],
    sourceReferences: [
      {
        title: 'TRIFED',
        url: 'https://trifed.tribal.gov.in',
        publisher: 'Ministry of Tribal Affairs',
      },
    ],
  },
  {
    slug: 'msme-udyam-small-business-guide',
    domain: 'livelihoods',
    subCategory: 'entrepreneurship',
    resourceType: 'official_portal',
    title: {
      en: 'Small Business Registration (Udyam MSME) & Artisan Support',
      te: 'చిన్న వ్యాపార నమోదు (ఉద్యమ్ MSME) & హస్తకళాకారుల మద్దతు',
    },
    summary: {
      en: 'Free official MSME registration awareness, financial literacy, digital marketing basics, and insurance awareness.',
      te: 'ఉచిత అధికారిక MSME నమోదు, ఆర్థిక అక్షరాస్యత, డిజిటల్ మార్కెటింగ్ మరియు బీమా అవగాహన.',
    },
    officialUrl: 'https://udyamregistration.gov.in',
    relatedSchemeSlugs: ['pm-vishwakarma-udyam-entrepreneurship'],
    sourceReferences: [
      {
        title: 'Udyam Registration',
        url: 'https://udyamregistration.gov.in',
        publisher: 'Ministry of MSME',
      },
      {
        title: 'PM Vishwakarma',
        url: 'https://pmvishwakarma.gov.in',
        publisher: 'Ministry of MSME',
      },
    ],
  },
  {
    slug: 'shg-micro-enterprises-literacy',
    domain: 'livelihoods',
    subCategory: 'shg',
    resourceType: 'awareness_guide',
    title: {
      en: 'Self-Help Group (SHG) Enterprises & Financial Literacy',
      te: 'స్వయం సహాయక సంఘాల (SHG) వ్యాపారాలు & ఆర్థిక అక్షరాస్యత',
    },
    summary: {
      en: 'Collective savings, record-keeping, banking safety (never share OTP/PIN), and exploring scheme convergence via myScheme.',
      te: 'సమిష్టి పొదుపు, రికార్డుల నిర్వహణ, బ్యాంకింగ్ భద్రత (OTP/PIN పంచుకోకండి) మరియు పథకాల అవగాహన.',
    },
    officialUrl: 'https://www.myscheme.gov.in',
    relatedSchemeSlugs: ['women-shg-empowerment'],
    sourceReferences: [
      { title: 'myScheme', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },

  // === 5. PREVENTIVE HEALTHCARE ===
  {
    slug: 'sickle-cell-awareness-mission',
    domain: 'health',
    subCategory: 'sickle_cell',
    resourceType: 'awareness_guide',
    title: {
      en: 'Sickle Cell Disease vs Sickle Cell Trait — Public Health Awareness',
      te: 'సికిల్ సెల్ వ్యాధి vs సికిల్ సెల్ ట్రెయిట్ — ప్రజారోగ్య అవగాహన',
    },
    summary: {
      en: 'Educational overview under the National Sickle Cell Anaemia Elimination Mission. Clearly distinguishes inherited Trait (carrier, usually healthy) from Disease (requires medical care).',
      te: 'జాతీయ సికిల్ సెల్ అనీమియా నిర్మూలన మిషన్ కింద అవగాహన. ట్రెయిట్ (సాధారణంగా ఆరోగ్యవంతమైన క్యారియర్) మరియు వ్యాధి (వైద్య పర్యవేక్షణ అవసరం) మధ్య స్పష్టమైన తేడా.',
    },
    details: {
      en: 'IMPORTANT: Educational information ONLY — NOT medical diagnosis, treatment advice, or prescription. Consult qualified government doctors/PHC for screening and counselling. Never share personal medical or genetic reports on public websites.',
      te: 'ముఖ్య గమనిక: ఇది కేవలం అవగాహన మాత్రమే — వైద్య నిర్ధారణ లేదా చికిత్స కాదు. పరీక్షల కోసం సమీప ప్రభుత్వ ఆసుపత్రి/PHC వైద్యుడిని సంప్రదించండి.',
    },
    highlights: [
      {
        en: 'Sickle Cell Trait (HbAS): carrier of one sickle gene; usually healthy with no severe symptoms — genetic counselling helps before marriage',
        te: 'సికిల్ సెల్ ట్రెయిట్ (HbAS): ఒక జన్యువు కలిగిన క్యారియర్ — సాధారణంగా తీవ్ర లక్షణాలు ఉండవు; వివాహానికి ముందు జన్యు కౌన్సెలింగ్ ఉపయోగపడుతుంది',
      },
      {
        en: 'Sickle Cell Disease (multiple genotypes, including HbSS, HbSC, and HbS/beta-thalassemia — not exclusively HbSS): requires regular qualified medical follow-up at a PHC/hospital',
        te: 'సికిల్ సెల్ వ్యాధి (HbSS, HbSC, HbS/బీటా-తలసేమియా వంటి అనేక జన్యు రకాలు — కేవలం HbSS మాత్రమే కాదు): PHC/ఆసుపత్రిలో నిరంతర అర్హత గల వైద్యుల పర్యవేక్షణ అవసరం',
      },
    ],
    officialUrl: 'https://sickle.nhm.gov.in',
    helpline: '104',
    relatedSchemeSlugs: ['ayushman-bharat-pmjay'],
    sourceReferences: [
      {
        title: 'Sickle Cell Portal (NHM)',
        url: 'https://sickle.nhm.gov.in',
        publisher: 'MoHFW / NHM',
      },
      { title: 'ICMR', url: 'https://www.icmr.gov.in', publisher: 'ICMR' },
    ],
  },
  {
    slug: 'malaria-dengue-tb-prevention',
    domain: 'health',
    subCategory: 'infectious_disease',
    resourceType: 'awareness_guide',
    title: {
      en: 'Malaria, Dengue, TB & Anaemia Prevention Awareness',
      te: 'మలేరియా, డెంగ్యూ, క్షయ (TB) & రక్తహీనత నివారణ అవగాహన',
    },
    summary: {
      en: 'Mosquito-source reduction, safe drinking water, sanitation, nutrition, and seeking timely PHC testing for persistent fever or cough.',
      te: 'దోమల నివారణ, సురక్షిత తాగునీరు, పారిశుధ్యం మరియు జ్వరం/దగ్గు ఉంటే సకాలంలో PHC లో పరీక్ష చేయించుకోవడం.',
    },
    details: {
      en: 'Educational guidance only — consult a qualified healthcare professional for diagnosis or medication. Emergency: call 108 (Ambulance) or 112.',
      te: 'కేవలం అవగాహన మాత్రమే — అత్యవసర పరిస్థితుల్లో 108 (అంబులెన్స్) లేదా 112 కు కాల్ చేయండి.',
    },
    officialUrl: 'https://www.mohfw.gov.in',
    helpline: '108',
    relatedSchemeSlugs: ['ayushman-bharat-pmjay', 'jal-jeevan-mission-water'],
    sourceReferences: [
      { title: 'MoHFW', url: 'https://www.mohfw.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'maternal-child-mental-health',
    domain: 'health',
    subCategory: 'maternal_child',
    resourceType: 'helpline_info',
    title: {
      en: 'Maternal Health, Immunization, Menstrual Hygiene & Mental Well-Being',
      te: 'తల్లీ-బిడ్డ ఆరోగ్యం, టీకాలు, రుతు పరిశుభ్రత & మానసిక ఆరోగ్యం',
    },
    summary: {
      en: 'Preventive care awareness, immunization schedules via PHC/ANM, nutrition support, and emergency preparedness.',
      te: 'PHC/ANM ద్వారా టీకాల అవగాహన, పోషకాహారం మరియు అత్యవసర ఆరోగ్య హెల్ప్‌లైన్లు.',
    },
    officialUrl: 'https://www.mohfw.gov.in',
    helpline: '104',
    relatedSchemeSlugs: ['icds-poshan-nutrition', 'ayushman-bharat-pmjay'],
    sourceReferences: [
      { title: 'MoHFW', url: 'https://www.mohfw.gov.in', publisher: 'Govt. of India' },
    ],
  },

  // === 6. WOMEN EMPOWERMENT ===
  {
    slug: 'women-rights-safety-helpline-181',
    domain: 'women_empowerment',
    subCategory: 'legal_safety',
    resourceType: 'helpline_info',
    title: {
      en: 'Women’s Legal Rights, Inheritance Awareness & Safety Helpline (181)',
      te: 'మహిళల చట్టపరమైన హక్కులు, వారసత్వ అవగాహన & భద్రతా హెల్ప్‌లైన్ (181)',
    },
    summary: {
      en: 'Safe access to Women Helpline 181, Emergency 112, Free Legal Aid 15100, and property/domestic-violence protection awareness.',
      te: 'మహిళా హెల్ప్‌లైన్ 181, అత్యవసర 112 మరియు ఉచిత న్యాయ సహాయం 15100 వివరాలు.',
    },
    details: {
      en: 'NEVER post private incident details on public web forms. In immediate danger call 181 or 112.',
      te: 'సున్నితమైన సంఘటనల వివరాలను పబ్లిక్ వెబ్ ఫారాల్లో నమోదు చేయకండి. తక్షణ సహాయం కోసం 181 లేదా 112 కు కాల్ చేయండి.',
    },
    officialUrl: 'https://wcd.gov.in',
    helpline: '181',
    relatedSchemeSlugs: ['women-shg-empowerment'],
    sourceReferences: [
      {
        title: 'Ministry of Women & Child Development',
        url: 'https://wcd.gov.in',
        publisher: 'Govt. of India',
      },
    ],
  },
  {
    slug: 'women-shg-digital-leadership',
    domain: 'women_empowerment',
    subCategory: 'leadership',
    resourceType: 'awareness_guide',
    title: {
      en: 'Women’s Education, SHG Enterprises, Digital Literacy & Gram Sabha Leadership',
      te: 'మహిళా విద్య, SHG వ్యాపారాలు, డిజిటల్ అక్షరాస్యత & గ్రామ సభ నాయకత్వం',
    },
    summary: {
      en: 'Encouraging women’s active participation in village planning, financial independence, and community leadership.',
      te: 'గ్రామ ప్రణాళిక, ఆర్థిక స్వయం సమృద్ధి మరియు సామాజిక నాయకత్వంలో మహిళల భాగస్వామ్యానికి మార్గదర్శనం.',
    },
    officialUrl: 'https://www.myscheme.gov.in',
    relatedSchemeSlugs: ['women-shg-empowerment', 'ntr-bharosa-senior-pensions'],
    sourceReferences: [
      { title: 'myScheme', url: 'https://www.myscheme.gov.in', publisher: 'Govt. of India' },
    ],
  },
  {
    slug: 'women-maternal-nutrition-access',
    domain: 'women_empowerment',
    subCategory: 'wellness',
    resourceType: 'awareness_guide',
    title: {
      en: 'Maternal Health, Anaemia Prevention & Nutrition Support Access',
      te: 'మాతృ ఆరోగ్యం, రక్తహీనత నివారణ & పోషకాహార మద్దతు',
    },
    summary: {
      en: 'Overview of Anganwadi/ICDS nutrition services and official health care touchpoints for mothers.',
      te: 'తల్లుల కోసం అంగన్‌వాడీ/ICDS పోషకాహార సేవలు మరియు ప్రభుత్వ ఆరోగ్య కేంద్రాలు.',
    },
    officialUrl: 'https://wcd.gov.in',
    relatedSchemeSlugs: ['icds-poshan-nutrition', 'ayushman-bharat-pmjay'],
    sourceReferences: [{ title: 'MoWCD', url: 'https://wcd.gov.in', publisher: 'Govt. of India' }],
  },

  // === 7. CHILD WELFARE & SOCIAL EMPOWERMENT ===
  {
    slug: 'child-protection-childline-1098',
    domain: 'child_welfare',
    subCategory: 'protection',
    resourceType: 'helpline_info',
    title: {
      en: 'Child Protection, Prevention of Child Marriage & Child Labour (1098)',
      te: 'బాలల రక్షణ, బాల్య వివాహ & బాల కార్మిక నిరోధం (1098)',
    },
    summary: {
      en: 'Verified emergency Childline 1098 awareness, constitutional Article 24 safeguards, and safe reporting without exposing child identities.',
      te: 'ధృవీకృత చైల్డ్‌లైన్ 1098, రాజ్యాంగ ఆర్టికల్ 24 రక్షణలు మరియు పిల్లల గోప్యతా భద్రత.',
    },
    details: {
      en: 'NEVER upload identifiable photos or names of children in public forms. Call 1098 or 112 directly for urgent protection.',
      te: 'పిల్లల ఫోటోలు లేదా పేర్లను పబ్లిక్ ఫారాల్లో అప్‌లోడ్ చేయకండి. అత్యవసర రక్షణకు 1098 లేదా 112 కు కాల్ చేయండి.',
    },
    officialUrl: 'https://wcd.gov.in',
    helpline: '1098',
    sourceReferences: [{ title: 'MoWCD', url: 'https://wcd.gov.in', publisher: 'Govt. of India' }],
  },
  {
    slug: 'anganwadi-early-education-nutrition',
    domain: 'child_welfare',
    subCategory: 'early_childhood',
    resourceType: 'awareness_guide',
    title: {
      en: 'Anganwadi Services, Early Childhood Education & School Enrolment (RTE)',
      te: 'అంగన్‌వాడీ సేవలు, పూర్వ ప్రాథమిక విద్య & పాఠశాల ప్రవేశం (RTE)',
    },
    summary: {
      en: 'Supporting ages 0–6 nutrition/pre-school care and ages 6–14 free & compulsory education awareness under Article 21A.',
      te: '0–6 ఏళ్ల పోషకాహారం/పూర్వ విద్య మరియు 6–14 ఏళ్ల ఉచిత నిర్బంధ విద్య (ఆర్టికల్ 21A).',
    },
    officialUrl: 'https://diksha.gov.in',
    relatedSchemeSlugs: ['icds-poshan-nutrition', 'ap-st-education-hostels'],
    sourceReferences: [
      { title: 'MoWCD', url: 'https://wcd.gov.in', publisher: 'Govt. of India' },
      { title: 'DIKSHA', url: 'https://diksha.gov.in', publisher: 'Ministry of Education' },
    ],
  },
  {
    slug: 'social-inclusion-disability-seniors',
    domain: 'child_welfare',
    subCategory: 'inclusion',
    resourceType: 'awareness_guide',
    title: {
      en: 'Disability Inclusion, Senior Citizen Welfare & Constitutional Equality',
      te: 'దివ్యాంగుల సమగ్రత, వృద్ధుల సంక్షేమం & రాజ్యాంగ సమానత్వం',
    },
    summary: {
      en: 'Inclusive community participation, UDID disability identity, social security pensions, and respect for every resident.',
      te: 'అందరి సమాన భాగస్వామ్యం, UDID కార్డ్ మరియు సామాజిక భద్రతా పెన్షన్ల అవగాహన.',
    },
    officialUrl: 'https://swavlambancard.gov.in',
    relatedSchemeSlugs: ['udid-swavlamban-disability', 'ntr-bharosa-senior-pensions'],
    sourceReferences: [
      { title: 'Swavlamban / UDID', url: 'https://swavlambancard.gov.in', publisher: 'DEPwD' },
    ],
  },
];
