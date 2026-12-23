/**
 * Verified Official Digital Citizen Services Navigation Directory — SALUGU 360° (Phase 11)
 * SALUGU 360° NEVER impersonates an official government portal or issues certificates.
 */
export const CITIZEN_SERVICES_SEED = [
  {
    slug: 'birth-death-certificates',
    title: { en: 'Birth & Death Certificates', te: 'జనన & మరణ ధృవపత్రాలు' },
    category: 'certificates',
    description: {
      en: 'Guidance on applying for official Birth or Death certificates via MeeSeva AP or your local Grama/Ward Sachivalayam.',
      te: 'మీసేవ లేదా గ్రామ/వార్డు సచివాలయం ద్వారా జనన/మరణ ధృవపత్రాలకు దరఖాస్తు చేసే మార్గదర్శనం.',
    },
    channels: ['meeseva', 'sachivalayam', 'online_portal'],
    requiredDocs: [
      {
        en: 'Hospital / ANM record or Panchayat register extract (when applicable)',
        te: 'ఆసుపత్రి / ANM రికార్డు లేదా పంచాయతీ నమోదు వివరాలు',
      },
    ],
    officialUrl: 'https://meeseva.ap.gov.in',
  },
  {
    slug: 'income-certificate',
    title: { en: 'Income Certificate', te: 'ఆదాయ ధృవీకరణ పత్రం' },
    category: 'certificates',
    description: {
      en: 'Used for scholarships and welfare verification. Issued solely by Revenue authorities through MeeSeva / Sachivalayam.',
      te: 'స్కాలర్‌షిప్‌లు మరియు సంక్షేమ ధృవీకరణ కోసం రెవెన్యూ అధికారులచే జారీ చేయబడే పత్రం.',
    },
    channels: ['meeseva', 'sachivalayam'],
    requiredDocs: [
      {
        en: 'Application form & household income declaration at Sachivalayam/MeeSeva',
        te: 'సచివాలయం/మీసేవ దరఖాస్తు & ఆదాయ వివరాలు',
      },
    ],
    officialUrl: 'https://meeseva.ap.gov.in',
  },
  {
    slug: 'caste-community-certificate',
    title: { en: 'Community / ST Caste Certificate', te: 'కుల (ST) ధృవీకరణ పత్రం' },
    category: 'certificates',
    description: {
      en: 'Official integrated community certificate issued after authorized Revenue verification via MeeSeva / Sachivalayam.',
      te: 'రెవెన్యూ విచారణ అనంతరం మీసేవ/సచివాలయం ద్వారా జారీ చేయబడే అధికారిక కుల ధృవీకరణ పత్రం.',
    },
    channels: ['meeseva', 'sachivalayam'],
    requiredDocs: [
      {
        en: 'School study / family lineage proof as requested by Tahsildar/VRO',
        te: 'పాఠశాల/కుటుంబ సంబంధిత ఆధారాలు (VRO/తహశీల్దార్ కోరినవి)',
      },
    ],
    officialUrl: 'https://meeseva.ap.gov.in',
  },
  {
    slug: 'residence-certificate',
    title: { en: 'Residence / Nativity Certificate', te: 'నివాస ధృవీకరణ పత్రం' },
    category: 'certificates',
    description: {
      en: 'Official proof of residence issued by authorized Revenue officials through MeeSeva AP / Sachivalayam.',
      te: 'మీసేవ/సచివాలయం ద్వారా జారీ చేయబడే అధికారిక నివాస ధృవీకరణ పత్రం.',
    },
    channels: ['meeseva', 'sachivalayam'],
    requiredDocs: [
      { en: 'Address / residence proof per MeeSeva checklist', te: 'మీసేవ చెక్‌లిస్ట్ ప్రకారం నివాస ఆధారాలు' },
    ],
    officialUrl: 'https://meeseva.ap.gov.in',
  },
  {
    slug: 'ration-card-epds',
    title: { en: 'Ration Card & e-KYC Services (EPDS AP)', te: 'రేషన్ కార్డ్ & e-KYC సేవలు (EPDS AP)' },
    category: 'ration_food',
    description: {
      en: 'Check ration card status, FPS allocations, and e-KYC guidance on the official AP Civil Supplies portal.',
      te: 'రేషన్ కార్డ్ స్థితి, FPS కేటాయింపులు మరియు e-KYC వివరాలు.',
    },
    channels: ['sachivalayam', 'online_portal'],
    requiredDocs: [{ en: 'Existing ration card reference', te: 'రేషన్ కార్డు వివరాలు' }],
    officialUrl: 'https://epdsap.ap.gov.in',
  },
  {
    slug: 'ntr-bharosa-pension-service',
    title: { en: 'Pension Services (NTR Bharosa AP)', te: 'పెన్షన్ సేవలు (NTR భరోసా AP)' },
    category: 'pensions',
    description: {
      en: 'Check official AP social security pension reports and apply through Grama/Ward Sachivalayam.',
      te: 'అధికారిక ఏపీ పెన్షన్ పోర్టల్ మరియు సచివాలయ సేవలు.',
    },
    channels: ['sachivalayam', 'online_portal'],
    requiredDocs: [
      {
        en: 'Age / category eligibility records verified at Sachivalayam',
        te: 'సచివాలయంలో ధృవీకరించే అర్హత రికార్డులు',
      },
    ],
    officialUrl: 'https://sspensions.ap.gov.in',
  },
  {
    slug: 'meebhoomi-land-records',
    title: {
      en: 'Land Records (Adangal, 1-B, FMB — Meebhoomi AP)',
      te: 'భూ రికార్డులు (అడంగల్, 1-B, FMB — మీభూమి)',
    },
    category: 'land_records',
    description: {
      en: 'View official AP Revenue Department land records (Adangal, ROR 1-B, village maps). For Agency/1-70 disputes consult authorized authorities.',
      te: 'ఏపీ రెవెన్యూ శాఖ అధికారిక భూ రికార్డుల పోర్టల్. 1/70 సమస్యలకు ఏజెన్సీ అధికారులను సంప్రదించండి.',
    },
    channels: ['online_portal', 'field_office'],
    requiredDocs: [
      {
        en: 'District, Mandal, Village, and Survey Number / Khata Number',
        te: 'జిల్లా, మండలం, గ్రామం & సర్వే/ఖాతా నంబర్',
      },
    ],
    officialUrl: 'https://meebhoomi.ap.gov.in',
  },
  {
    slug: 'fra-claim-guidance',
    title: {
      en: 'Forest Rights Act (FRA) Claim Guidance',
      te: 'అటవీ హక్కుల చట్టం (FRA) క్లెయిమ్ మార్గదర్శనం',
    },
    category: 'forest_rights',
    description: {
      en: 'Official Ministry of Tribal Affairs resource on IFR/CFR claims submitted through your village Forest Rights Committee (FRC) & Gram Sabha.',
      te: 'గ్రామ అటవీ హక్కుల కమిటీ (FRC) & గ్రామ సభ ద్వారా సమర్పించే IFR/CFR క్లెయిమ్‌ల అధికారిక సమాచారం.',
    },
    channels: ['field_office', 'online_portal'],
    requiredDocs: [
      {
        en: 'Evidence listed in FRA Rules (verify with FRC / SDLC)',
        te: 'FRA నిబంధనల ప్రకారం ఆధారాలు (FRC వద్ద ధృవీకరించండి)',
      },
    ],
    officialUrl: 'https://tribal.nic.in',
  },
  {
    slug: 'scholarship-portals',
    title: {
      en: 'Scholarship Portals (Jnanabhumi AP & NSP)',
      te: 'స్కాలర్‌షిప్ పోర్టళ్లు (జ్ఞానభూమి AP & NSP)',
    },
    category: 'scholarships',
    description: {
      en: 'Official portals for Andhra Pradesh state and national ST scholarships. Never pay unauthorized middlemen.',
      te: 'ఆంధ్రప్రదేశ్ రాష్ట్ర మరియు జాతీయ ST స్కాలర్‌షిప్ అధికారిక పోర్టళ్లు.',
    },
    channels: ['online_portal'],
    requiredDocs: [
      { en: 'Admission proof, ST & income certificates', te: 'ప్రవేశ రుజువు, ST & ఆదాయ పత్రాలు' },
    ],
    officialUrl: 'https://jnanabhumi.ap.gov.in',
  },
  {
    slug: 'apssdc-employment-registration',
    title: {
      en: 'Youth Skill & Employment Registration (APSSDC)',
      te: 'యువత నైపుణ్య & ఉపాధి నమోదు (APSSDC)',
    },
    category: 'employment',
    description: {
      en: 'Official Andhra Pradesh skill training and placement-oriented youth portal.',
      te: 'ఆంధ్రప్రదేశ్ అధికారిక నైపుణ్య శిక్షణ & ఉపాధి పోర్టల్.',
    },
    channels: ['online_portal'],
    requiredDocs: [{ en: 'Educational qualification details', te: 'విద్యార్హత వివరాలు' }],
    officialUrl: 'https://apssdc.in',
  },
  {
    slug: 'mgnrega-job-cards',
    title: { en: 'MGNREGA Job Card & Wage Tracking', te: 'MGNREGA జాబ్ కార్డ్ & వేతన ట్రాకింగ్' },
    category: 'employment',
    description: {
      en: 'Official national rural employment portal to verify job cards, muster rolls, and work status.',
      te: 'జాబ్ కార్డులు, మస్టర్ రోల్స్ మరియు పనుల స్థితిని సరిచూసుకునే అధికారిక పోర్టల్.',
    },
    channels: ['online_portal', 'field_office'],
    requiredDocs: [
      { en: 'Job Card number / Panchayat reference', te: 'జాబ్ కార్డ్ నంబర్ / పంచాయతీ వివరాలు' },
    ],
    officialUrl: 'https://nrega.nic.in',
  },
  {
    slug: 'pgrs-ap-official-grievance',
    title: {
      en: 'Official AP Grievance Portal (PGRS / Meekosam)',
      te: 'అధికారిక ఏపీ ఫిర్యాదుల పోర్టల్ (PGRS / మీకోసం)',
    },
    category: 'grievance_redressal',
    description: {
      en: 'Official Government of Andhra Pradesh grievance portal — separate from SALUGU 360° internal issue tracking.',
      te: 'SALUGU 360° నుండి వేరుగా ఉండే అధికారిక ఆంధ్రప్రదేశ్ ప్రభుత్వ ఫిర్యాదుల పోర్టల్.',
    },
    channels: ['online_portal', 'field_office'],
    requiredDocs: [
      { en: 'Clear summary of grievance & concerned department', te: 'ఫిర్యాదు సారాంశం & సంబంధిత శాఖ' },
    ],
    officialUrl: 'https://pgrs.ap.gov.in',
  },
  {
    slug: 'rti-online-central',
    title: { en: 'RTI Online (Central Public Authorities)', te: 'RTI ఆన్‌లైన్ (కేంద్ర ప్రభుత్వ శాఖలు)' },
    category: 'rti',
    description: {
      en: 'Official DoPT portal to file Right to Information requests with Central Ministries/Departments. For AP state offices, submit to the designated PIO.',
      te: 'కేంద్ర ప్రభుత్వ శాఖలకు సమాచార హక్కు దరఖాస్తులు వేసే అధికారిక పోర్టల్.',
    },
    channels: ['online_portal'],
    requiredDocs: [
      {
        en: 'Specific public records list & prescribed fee (BPL exemptions apply)',
        te: 'కావలసిన రికార్డుల జాబితా & నిర్దేశిత రుసుము',
      },
    ],
    officialUrl: 'https://rtionline.gov.in',
  },
  {
    slug: 'free-legal-aid-apslsa',
    title: {
      en: 'Free Legal Aid (NALSA / APSLSA — 15100)',
      te: 'ఉచిత న్యాయ సహాయం (NALSA / APSLSA — 15100)',
    },
    category: 'legal_aid',
    description: {
      en: 'Connect with District / State Legal Services Authorities for eligible free legal advice, panel advocates, and Lok Adalats.',
      te: 'అర్హులైన పౌరులకు ఉచిత న్యాయ సలహా, న్యాయవాదులు మరియు లోక్ అదాలత్ సేవలు.',
    },
    channels: ['helpline', 'online_portal', 'field_office'],
    requiredDocs: [{ en: 'Brief factual summary of legal concern', te: 'న్యాయ సమస్య సంక్షిప్త వివరాలు' }],
    officialUrl: 'https://andhrapradesh.nalsa.gov.in',
    helpline: '15100',
  },
  {
    slug: 'udid-swavlamban-service',
    title: {
      en: 'Unique Disability ID (Swavlamban Card)',
      te: 'ఏకీకృత వికలాంగుల కార్డ్ (UDID / స్వావలంబన్)',
    },
    category: 'disability_id',
    description: {
      en: 'Apply, renew, or track official national Unique Disability ID cards.',
      te: 'అధికారిక జాతీయ UDID కార్డు కోసం దరఖాస్తు లేదా ట్రాకింగ్.',
    },
    channels: ['online_portal', 'field_office'],
    requiredDocs: [
      { en: 'Medical assessment documentation per portal checklist', te: 'వైద్య ధృవీకరణ రికార్డులు' },
    ],
    officialUrl: 'https://swavlambancard.gov.in',
  },
];
