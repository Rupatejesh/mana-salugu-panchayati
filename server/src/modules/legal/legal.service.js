import { ApiError } from '../../utils/ApiError.js';
import { LegalArticle, LegalSource } from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';

const CITIZEN_ASSISTANCE_MAP = [
  {
    issue: 'land_transfer',
    title: {
      en: 'Land Transfer / Land Alienation Concern in Scheduled Area',
      te: 'షెడ్యూల్డ్ ప్రాంతంలో భూ బదిలీ / భూ ఆక్రమణ సమస్య',
    },
    relevantLaw: {
      en: 'AP Scheduled Areas Land Transfer Regulation, 1959 & Regulation 1 of 1970; Fifth Schedule',
      te: 'ఏపీ షెడ్యూల్డ్ ప్రాంతాల భూ బదిలీ నిబంధన, 1959 & 1/1970; ఐదవ షెడ్యూల్',
    },
    articleSlug: 'ap-ltr-1959-1970-awareness',
    authority: {
      en: 'Special Deputy Collector (Tribal Welfare) / RDO / Agency Divisional Officer & Collector (Agent to Government)',
      te: 'స్పెషల్ డిప్యూటీ కలెక్టర్ (గిరిజన సంక్షేమం) / RDO / ఏజెన్సీ డివిజనల్ అధికారి & జిల్లా కలెక్టర్',
    },
    documents: {
      en: [
        'Survey number / 1-B / Adangal (if available)',
        'ST certificate (if applicable)',
        'Any prior notices/agreements',
      ],
      te: ['సర్వే నంబర్ / 1-B / అడంగల్ (అందుబాటులో ఉంటే)', 'ST కుల ధృవీకరణ పత్రం', 'పాత నోటీసులు లేదా పత్రాలు'],
    },
    freeLegalAid: 'Call NALSA/APSLSA Toll-Free Helpline 15100 or visit your local DLSA / MLSC.',
    officialComplaintNote: {
      en: 'SALUGU 360° cannot file LTR cases or promise land restoration. Seek official Agency/Revenue proceedings and qualified legal counsel.',
      te: 'SALUGU 360° LTR కేసులను దాఖలు చేయదు లేదా భూమి పునరుద్ధరణకు హామీ ఇవ్వదు. అధికారిక ఏజెన్సీ/రెవెన్యూ అధికారులను సంప్రదించండి.',
    },
  },
  {
    issue: 'forest_claim',
    title: {
      en: 'Individual or Community Forest Rights Claim / Eviction Concern',
      te: 'వ్యక్తిగత లేదా సమాజ అటవీ హక్కుల క్లెయిమ్ / తొలగింపు ఆందోళన',
    },
    relevantLaw: {
      en: 'Forest Rights Act, 2006 (Central Act 2 of 2007) & FRA Rules',
      te: 'అటవీ హక్కుల చట్టం, 2006 (FRA) & నిబంధనలు',
    },
    articleSlug: 'fra-act-2006-forest-rights',
    authority: {
      en: 'Forest Rights Committee (FRC) → Gram Sabha → SDLC → DLC (District Collector)',
      te: 'అటవీ హక్కుల కమిటీ (FRC) → గ్రామ సభ → SDLC → DLC (జిల్లా కలెక్టర్)',
    },
    documents: {
      en: [
        'Evidence of residence/occupation per FRA Rules (check official checklist)',
        'Gram Sabha resolution copy',
      ],
      te: ['FRA నిబంధనల ప్రకారం నివాస/సాగు ఆధారాలు', 'గ్రామ సభ తీర్మాన ప్రతి'],
    },
    freeLegalAid: 'Call 15100 (APSLSA / DLSA) for free legal guidance on FRA appeals.',
    officialComplaintNote: {
      en: 'Statutory FRA claims must be submitted through the village FRC & Gram Sabha — not via this website.',
      te: 'అధికారిక FRA క్లెయిమ్‌లను గ్రామ FRC & గ్రామ సభ ద్వారా మాత్రమే సమర్పించాలి.',
    },
  },
  {
    issue: 'gram_sabha',
    title: {
      en: 'Gram Sabha Participation, Village Plan or Minor Forest Produce Question',
      te: 'గ్రామ సభ, గ్రామ అభివృద్ధి ప్రణాళిక లేదా చిన్నతరహా అటవీ ఉత్పత్తులు',
    },
    relevantLaw: {
      en: 'PESA Act, 1996 (Act 40 of 1996) & AP PESA Rules, 2011',
      te: 'పేసా చట్టం, 1996 & ఏపీ పేసా నిబంధనలు, 2011',
    },
    articleSlug: 'pesa-act-1996-gram-sabha',
    authority: {
      en: 'Village Gram Sabha, Panchayat Secretary, MPDO, ITDA Project Officer',
      te: 'గ్రామ సభ, పంచాయతీ కార్యదర్శి, MPDO, ఐటీడీఏ ప్రాజెక్ట్ అధికారి',
    },
    documents: {
      en: ['Meeting notice / agenda copy (when public)', 'Written community suggestion'],
      te: ['సమావేశ నోటీసు / ఎజెండా ప్రతి', 'వ్రాతపూర్వక సమాజ సూచన'],
    },
    freeLegalAid: 'Call 15100 (DLSA / APSLSA) for rights awareness.',
    officialComplaintNote: {
      en: 'Online suggestions on SALUGU 360° are NOT official Gram Sabha decisions.',
      te: 'SALUGU 360° లోని ఆన్‌లైన్ సూచనలు అధికారిక గ్రామ సభ తీర్మానాలు కావు.',
    },
  },
  {
    issue: 'atrocity_safety',
    title: {
      en: 'Immediate Safety, Discrimination or Atrocity Incident',
      te: 'తక్షణ భద్రత, వివక్ష లేదా అత్యాచార ఘటన',
    },
    relevantLaw: {
      en: 'SC/ST (Prevention of Atrocities) Act, 1989 (Act 33 of 1989)',
      te: 'SC/ST (అత్యాచారాల నిరోధక) చట్టం, 1989',
    },
    articleSlug: 'sc-st-poa-act-1989',
    authority: {
      en: 'Emergency 112 / Police 100 · Nearest Police Station · SP · District Collector · NCST',
      te: 'అత్యవసర 112 / పోలీస్ 100 · సమీప పోలీస్ స్టేషన్ · ఎస్పీ · జిల్లా కలెక్టర్ · NCST',
    },
    documents: {
      en: [
        'Do NOT upload sensitive details on public websites',
        'Preserve official FIR/receipt copy from Police',
      ],
      te: ['సున్నితమైన వివరాలను వెబ్‌సైట్లలో అప్‌లోడ్ చేయకండి', 'పోలీస్ స్టేషన్ FIR/రసీదు ప్రతిని భద్రపరుచుకోండి'],
    },
    freeLegalAid: 'Call 15100 (APSLSA / DLSA) for free victim legal assistance.',
    officialComplaintNote: {
      en: 'Always report emergencies directly to 112 / 100 or the Police Station.',
      te: 'అత్యవసర పరిస్థితుల్లో వెంటనే 112 / 100 లేదా పోలీస్ స్టేషన్‌లో ఫిర్యాదు చేయండి.',
    },
  },
  {
    issue: 'public_records',
    title: {
      en: 'Requesting Official Public Records or Development Expenditure Info',
      te: 'ప్రభుత్వ ప్రజా రికార్డులు లేదా అభివృద్ధి వ్యయ వివరాలు కోరడం',
    },
    relevantLaw: {
      en: 'Right to Information (RTI) Act, 2005 (Act 22 of 2005)',
      te: 'సమాచార హక్కు (RTI) చట్టం, 2005',
    },
    articleSlug: 'rti-act-2005-transparency',
    authority: {
      en: 'Public Information Officer (PIO) of the concerned department · AP State Information Commission',
      te: 'సంబంధిత శాఖ యొక్క PIO · ఏపీ సమాచార కమిషన్',
    },
    documents: {
      en: [
        'Clear written list of records sought',
        'Prescribed application fee (exemptions exist for BPL)',
      ],
      te: ['కోరుతున్న రికార్డుల స్పష్టమైన జాబితా', 'నిర్దేశిత రుసుము (BPL మినహాయింపు ఉంది)'],
    },
    freeLegalAid: 'Call 15100 for guidance if you need help drafting an appeal.',
    officialComplaintNote: {
      en: 'SALUGU 360° is NOT an official PIO portal.',
      te: 'SALUGU 360° అధికారిక PIO పోర్టల్ కాదు.',
    },
  },
  {
    issue: 'wage_employment',
    title: {
      en: 'Job Card, Rural Work Demand or Wage Payment Awareness',
      te: 'జాబ్ కార్డ్, గ్రామీణ ఉపాధి పని డిమాండ్ లేదా వేతన అవగాహన',
    },
    relevantLaw: {
      en: 'MGNREGA Act, 2005 (Act 42 of 2005)',
      te: 'MGNREGA చట్టం, 2005',
    },
    articleSlug: 'mgnrega-act-2005-employment',
    authority: {
      en: 'Gram Panchayat / Field Assistant · MPDO · District Collector',
      te: 'గ్రామ పంచాయతీ / ఫీల్డ్ అసిస్టెంట్ · MPDO · జిల్లా కలెక్టర్',
    },
    documents: {
      en: ['MGNREGA Job Card number', 'Dated work demand receipt'],
      te: ['MGNREGA జాబ్ కార్డ్ నంబర్', 'తేదీ ఉన్న పని డిమాండ్ రసీదు'],
    },
    freeLegalAid: 'Call 15100 (DLSA / APSLSA).',
    officialComplaintNote: {
      en: 'For official wage disputes, follow the MPDO / Social Audit mechanism.',
      te: 'అధికారిక వేతన సమస్యలకు MPDO / సామాజిక తనిఖీ యంత్రాంగాన్ని సంప్రదించండి.',
    },
  },
  {
    issue: 'school_education',
    title: {
      en: 'Elementary School Admission or Quality Concern (Ages 6–14)',
      te: 'ప్రాథమిక పాఠశాల ప్రవేశం లేదా నాణ్యత సమస్య (6–14 ఏళ్లు)',
    },
    relevantLaw: {
      en: 'Right to Education (RTE) Act, 2009 & Article 21A',
      te: 'విద్యా హక్కు (RTE) చట్టం, 2009 & ఆర్టికల్ 21A',
    },
    articleSlug: 'rte-act-2009-education',
    authority: {
      en: 'School Management Committee (SMC), MEO, DEO, SCPCR',
      te: 'పాఠశాల యాజమాన్య కమిటీ (SMC), MEO, DEO, బాలల హక్కుల కమిషన్',
    },
    documents: {
      en: ['Written request to Headmaster / MEO'],
      te: ['ప్రధానోపాధ్యాయులు / MEO కు వ్రాతపూర్వక అభ్యర్థన'],
    },
    freeLegalAid: 'Call Childline 1098 or Legal Aid 15100.',
    officialComplaintNote: {
      en: 'Internal civic issues may also be logged under Education on SALUGU 360°.',
      te: 'స్థానిక విద్యా సమస్యలను SALUGU 360° ఫిర్యాదుల పోర్టల్‌లోనూ నమోదు చేయవచ్చు.',
    },
  },
  {
    issue: 'free_legal_aid',
    title: {
      en: 'Need Free Legal Advice or Advocate Representation',
      te: 'ఉచిత న్యాయ సలహా లేదా న్యాయవాది సహాయం కావాలి',
    },
    relevantLaw: {
      en: 'Legal Services Authorities Act, 1987 (Section 12)',
      te: 'న్యాయ సేవా అధికార సంస్థల చట్టం, 1987 (సెక్షన్ 12)',
    },
    articleSlug: 'legal-services-act-1987',
    authority: {
      en: 'NALSA Helpline 15100 · APSLSA (andhrapradesh.nalsa.gov.in) · Local DLSA / MLSC',
      te: 'NALSA హెల్ప్‌లైన్ 15100 · APSLSA · స్థానిక DLSA / MLSC',
    },
    documents: {
      en: ['Brief factual summary', 'Relevant identity/category proof as requested by DLSA'],
      te: ['సమస్య సంక్షిప్త వివరాలు', 'DLSA కోరే అవసరమైన పత్రాలు'],
    },
    freeLegalAid: 'Toll-Free 15100 (verified via NALSA).',
    officialComplaintNote: {
      en: 'Only Legal Services Authorities determine formal eligibility and assign panel advocates.',
      te: 'అర్హత మరియు న్యాయవాది నియామకాన్ని అధికారిక న్యాయ సేవా సంస్థలు మాత్రమే నిర్ధారిస్తాయి.',
    },
  },
  {
    issue: 'land_acquisition',
    title: {
      en: 'Public Project Land Acquisition, Consent or Rehabilitation Question',
      te: 'ప్రభుత్వ ప్రాజెక్టు భూసేకరణ, సమ్మతి లేదా పునరావాస ప్రశ్న',
    },
    relevantLaw: {
      en: 'RFCTLARR Act, 2013 (Section 41 Scheduled Area safeguards) & PESA Act, 1996',
      te: 'RFCTLARR చట్టం, 2013 (సెక్షన్ 41) & పేసా చట్టం, 1996',
    },
    articleSlug: 'rfctlarr-act-2013-land-acquisition',
    authority: {
      en: 'Gram Sabha, Land Acquisition Officer / RDO, District Collector',
      te: 'గ్రామ సభ, భూసేకరణ అధికారి / RDO, జిల్లా కలెక్టర్',
    },
    documents: {
      en: ['Official acquisition notice copy', 'Gram Sabha meeting record'],
      te: ['అధికారిక భూసేకరణ నోటీసు ప్రతి', 'గ్రామ సభ సమావేశ రికార్డు'],
    },
    freeLegalAid: 'Call 15100 (DLSA / APSLSA).',
    officialComplaintNote: {
      en: 'Verify official gazette notifications and consult a legal aid advocate promptly.',
      te: 'అధికారిక గెజిట్ నోటిఫికేషన్లను పరిశీలించి తక్షణమే న్యాయ సలహా పొందండి.',
    },
  },
];

function serializeArticle(doc, { includeHistory = false } = {}) {
  const sources = Array.isArray(doc.sourceIds)
    ? doc.sourceIds
        .filter((s) => s && typeof s === 'object' && s.title)
        .map((s) => ({
          id: String(s._id),
          slug: s.slug || '',
          title: s.title,
          officialUrl: s.officialUrl,
          publisher: s.publisher,
          actNumber: s.actNumber || '',
          year: s.year ?? null,
          jurisdiction: s.jurisdiction || 'India',
          commencementDate: s.commencementDate || '',
          amendmentStatus: s.amendmentStatus || '',
          sourceStatus: s.sourceStatus || 'pending_verification',
          documentType: s.documentType,
        }))
    : [];

  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    category: doc.category,
    provisionType: doc.provisionType,
    statutoryRef: doc.statutoryRef,
    articleNumbers: doc.articleNumbers || [],
    tags: doc.tags || [],
    jurisdiction: doc.jurisdiction || 'India',
    commencementDate: doc.commencementDate || '',
    amendmentStatus: doc.amendmentStatus || '',
    simpleExplanation: doc.simpleExplanation,
    practicalExample: doc.practicalExample || { en: '', te: '' },
    applicability: doc.applicability,
    limitations: doc.limitations || { en: '', te: '' },
    authorityToApproach: doc.authorityToApproach || { en: '', te: '' },
    documentsMayBeRequired: doc.documentsMayBeRequired || [],
    caseStudies: doc.caseStudies || [],
    timeline: doc.timeline || [],
    faqs: doc.faqs || [],
    relatedSlugs: doc.relatedSlugs || [],
    responsibleInstitution: doc.responsibleInstitution || '',
    sources,
    editorialStatus: doc.editorialStatus || 'draft',
    version: doc.version || 1,
    featured: Boolean(doc.featured),
    disclaimerRequired: true,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      reviewNotes: doc.verification?.reviewNotes || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
      nextReviewDate: doc.verification?.nextReviewDate || null,
    },
    ...(includeHistory ? { versionHistory: doc.versionHistory || [] } : {}),
    updatedAt: doc.updatedAt,
  };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter(query, { publicOnly = true } = {}) {
  const filter = {};
  if (publicOnly) {
    filter.editorialStatus = 'published';
  } else if (query.editorialStatus) {
    filter.editorialStatus = query.editorialStatus;
  }

  if (query.category) filter.category = query.category;
  if (query.provisionType) filter.provisionType = query.provisionType;
  if (query.tag) filter.tags = query.tag.toLowerCase();
  if (query.article)
    filter.articleNumbers = { $regex: new RegExp(`^${escapeRegex(query.article)}$`, 'i') };
  if (query.verificationStatus) filter['verification.status'] = query.verificationStatus;
  if (query.featured === 'true') filter.featured = true;
  if (query.featured === 'false') filter.featured = false;

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { 'title.en': rx },
      { 'title.te': rx },
      { statutoryRef: rx },
      { 'simpleExplanation.en': rx },
      { 'simpleExplanation.te': rx },
      { tags: rx },
      { articleNumbers: rx },
    ];
  }

  return filter;
}

export async function listPublicArticles(query) {
  const filter = buildFilter(query, { publicOnly: true });
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    LegalArticle.find(filter)
      .populate('sourceIds')
      .sort({ featured: -1, createdAt: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    LegalArticle.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeArticle(d)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function listManageArticles(query) {
  const filter = buildFilter(query, { publicOnly: false });
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    LegalArticle.find(filter)
      .populate('sourceIds')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    LegalArticle.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeArticle(d, { includeHistory: true })),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function getPublicArticleBySlug(slug) {
  const doc = await LegalArticle.findOne({ slug, editorialStatus: 'published' })
    .populate('sourceIds')
    .lean();
  if (!doc) {
    throw new ApiError(404, 'LEGAL_ARTICLE_NOT_FOUND', 'Published legal article not found.');
  }
  return serializeArticle(doc, { includeHistory: true });
}

export async function listLegalSources() {
  const items = await LegalSource.find().sort({ year: -1, title: 1 }).lean();
  return items.map((s) => ({
    id: String(s._id),
    slug: s.slug || '',
    title: s.title,
    officialUrl: s.officialUrl,
    publisher: s.publisher,
    actNumber: s.actNumber || '',
    year: s.year ?? null,
    jurisdiction: s.jurisdiction || 'India',
    commencementDate: s.commencementDate || '',
    amendmentStatus: s.amendmentStatus || '',
    sourceStatus: s.sourceStatus || 'pending_verification',
    documentType: s.documentType,
    lastCheckedAt: s.lastCheckedAt || null,
  }));
}

export async function getConstitutionIndex() {
  const docs = await LegalArticle.find({ editorialStatus: 'published' })
    .select('slug title articleNumbers statutoryRef verification.status category')
    .lean();

  const map = new Map();
  for (const d of docs) {
    for (const art of d.articleNumbers || []) {
      if (!map.has(art)) {
        map.set(art, {
          article: art,
          articles: [],
        });
      }
      map.get(art).articles.push({
        slug: d.slug,
        title: d.title,
        statutoryRef: d.statutoryRef,
        verificationStatus: d.verification?.status || 'pending_verification',
      });
    }
  }
  return Array.from(map.values());
}

export function getCitizenAssistance(issue) {
  if (!issue) return CITIZEN_ASSISTANCE_MAP;
  return CITIZEN_ASSISTANCE_MAP.filter((item) => item.issue === issue);
}

export async function createLegalDraft(payload, { user, req }) {
  const existing = await LegalArticle.findOne({ slug: payload.slug }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'SLUG_EXISTS', 'An article with this slug already exists.');
  }

  const { changeSummary, ...fields } = payload;
  const created = await LegalArticle.create({
    ...fields,
    editorialStatus: 'draft',
    authorId: user.id,
    version: 1,
    versionHistory: [
      {
        version: 1,
        summary: changeSummary || 'Initial editorial draft created.',
        editorialStatus: 'draft',
        updatedBy: user.id,
        updatedAt: new Date(),
      },
    ],
    verification: { status: 'pending_verification', lastVerifiedDate: null },
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_article.created',
    resourceType: 'legal_article',
    resourceId: created._id,
    afterDiff: { slug: created.slug, editorialStatus: 'draft' },
  });

  const hydrated = await LegalArticle.findById(created._id).populate('sourceIds').lean();
  return serializeArticle(hydrated, { includeHistory: true });
}

export async function updateLegalDraft(id, payload, { user, req }) {
  const doc = await LegalArticle.findById(id);
  if (!doc) throw new ApiError(404, 'LEGAL_ARTICLE_NOT_FOUND', 'Legal article not found.');

  const { changeSummary, ...fields } = payload;
  Object.assign(doc, fields);
  doc.version = (doc.version || 1) + 1;
  doc.editorialStatus = 'draft';
  doc.verification.status = 'pending_verification';
  doc.versionHistory.push({
    version: doc.version,
    summary: changeSummary || 'Draft updated; re-verification required.',
    editorialStatus: 'draft',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_article.updated',
    resourceType: 'legal_article',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, version: doc.version, editorialStatus: 'draft' },
  });

  const hydrated = await LegalArticle.findById(doc._id).populate('sourceIds').lean();
  return serializeArticle(hydrated, { includeHistory: true });
}

export async function submitArticleForReview(id, { user, req }) {
  const doc = await LegalArticle.findById(id);
  if (!doc) throw new ApiError(404, 'LEGAL_ARTICLE_NOT_FOUND', 'Legal article not found.');
  if (!['draft', 'published', 'verified'].includes(doc.editorialStatus)) {
    throw new ApiError(
      400,
      'INVALID_TRANSITION',
      'Article cannot be submitted for review from this state.'
    );
  }
  doc.editorialStatus = 'in_review';
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: 'Submitted for independent legal_reviewer verification.',
    editorialStatus: 'in_review',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_article.submitted_review',
    resourceType: 'legal_article',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, editorialStatus: 'in_review' },
  });

  return serializeArticle(doc.toObject(), { includeHistory: true });
}

export async function verifyLegalArticle(id, { reviewNotes, nextReviewDays }, { user, req }) {
  const doc = await LegalArticle.findById(id);
  if (!doc) throw new ApiError(404, 'LEGAL_ARTICLE_NOT_FOUND', 'Legal article not found.');

  // Strict Maker-Checker: author cannot self-verify their own draft (except explicit super_admin override? No — enforce strictly!)
  if (doc.authorId && String(doc.authorId) === String(user.id)) {
    throw new ApiError(
      403,
      'SELF_VERIFICATION_BLOCKED',
      'Maker-Checker policy: the author of a legal article cannot independently verify it.'
    );
  }
  if (!doc.sourceIds || doc.sourceIds.length === 0) {
    throw new ApiError(
      400,
      'PRIMARY_SOURCE_REQUIRED',
      'At least one primary legal source must be attached before verifying an article.'
    );
  }

  const now = new Date();
  const nextReviewDate = new Date(now.getTime() + nextReviewDays * 86400000);
  doc.editorialStatus = 'verified';
  doc.verification.status = 'verified';
  doc.verification.reviewerId = user.id;
  doc.verification.reviewNotes = reviewNotes;
  doc.verification.lastVerifiedDate = now;
  doc.verification.nextReviewDate = nextReviewDate;
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: `Verified against primary source: ${reviewNotes}`,
    editorialStatus: 'verified',
    updatedBy: user.id,
    updatedAt: now,
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_article.verified',
    resourceType: 'legal_article',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, editorialStatus: 'verified', verificationStatus: 'verified' },
  });

  const hydrated = await LegalArticle.findById(doc._id).populate('sourceIds').lean();
  return serializeArticle(hydrated, { includeHistory: true });
}

export async function publishLegalArticle(id, { user, req }) {
  const doc = await LegalArticle.findById(id);
  if (!doc) throw new ApiError(404, 'LEGAL_ARTICLE_NOT_FOUND', 'Legal article not found.');
  if (doc.editorialStatus !== 'verified') {
    throw new ApiError(
      400,
      'VERIFICATION_REQUIRED',
      'Article must be verified by a legal_reviewer before publishing.'
    );
  }
  doc.editorialStatus = 'published';
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: 'Published to public Tribal Constitutional & Legal Rights Centre.',
    editorialStatus: 'published',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_article.published',
    resourceType: 'legal_article',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, editorialStatus: 'published' },
  });

  const hydrated = await LegalArticle.findById(doc._id).populate('sourceIds').lean();
  return serializeArticle(hydrated, { includeHistory: true });
}

export async function createLegalSource(payload, { user, req }) {
  const existing = await LegalSource.findOne({ slug: payload.slug }).select('_id').lean();
  if (existing) throw new ApiError(409, 'SOURCE_SLUG_EXISTS', 'Source slug already exists.');

  const created = await LegalSource.create({
    ...payload,
    lastCheckedAt: payload.sourceStatus === 'verified_primary' ? new Date() : null,
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'legal_source.created',
    resourceType: 'legal_source',
    resourceId: created._id,
    afterDiff: { slug: created.slug, officialUrl: created.officialUrl },
  });

  return {
    id: String(created._id),
    slug: created.slug,
    title: created.title,
    officialUrl: created.officialUrl,
    publisher: created.publisher,
    actNumber: created.actNumber,
    year: created.year,
    jurisdiction: created.jurisdiction,
    sourceStatus: created.sourceStatus,
    documentType: created.documentType,
  };
}
