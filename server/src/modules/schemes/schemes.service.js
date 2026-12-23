import { ApiError } from '../../utils/ApiError.js';
import { CitizenService, Panchayat, Scheme, SCHEME_CATEGORIES } from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeScheme(doc, { includeHistory = false } = {}) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    category: doc.category,
    department: doc.department,
    objective: doc.objective,
    targetBeneficiaries: doc.targetBeneficiaries || { en: '', te: '' },
    geographicApplicability: doc.geographicApplicability || { en: '', te: '' },
    eligibility: doc.eligibility,
    eligibilityTags: doc.eligibilityTags || [],
    benefits: doc.benefits,
    requiredDocs: doc.requiredDocs || [],
    applicationProcess: doc.applicationProcess,
    officialUrl: doc.officialUrl || '',
    helpline: doc.helpline || '',
    openingDate: doc.openingDate || null,
    deadline: doc.deadline || null,
    sourceReferences: doc.sourceReferences || [],
    faqs: doc.faqs || [],
    relatedSlugs: doc.relatedSlugs || [],
    operationalStatus: doc.status || 'unknown',
    editorialStatus: doc.editorialStatus || 'draft',
    keywords: doc.keywords || [],
    version: doc.version || 1,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      reviewNotes: doc.verification?.reviewNotes || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
    ...(includeHistory ? { versionHistory: doc.versionHistory || [] } : {}),
    updatedAt: doc.updatedAt,
  };
}

function serializeService(doc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    category: doc.category,
    description: doc.description,
    channels: doc.channels || [],
    requiredDocs: doc.requiredDocs || [],
    officialUrl: doc.officialUrl || '',
    helpline: doc.helpline || '',
    disclaimerRequired: true,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
  };
}

export async function listPublicSchemes(query) {
  const filter = { editorialStatus: 'published' };
  if (query.category) filter.category = query.category;
  if (query.status) filter.status = query.status;
  if (query.verificationStatus) filter['verification.status'] = query.verificationStatus;
  if (query.tag) filter.eligibilityTags = query.tag;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { 'title.en': rx },
      { 'title.te': rx },
      { 'objective.en': rx },
      { department: rx },
      { keywords: rx },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    Scheme.find(filter).sort({ createdAt: 1 }).skip(skip).limit(query.limit).lean(),
    Scheme.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeScheme(d)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function getSchemeCategoriesSummary() {
  const counts = await Scheme.aggregate([
    { $match: { editorialStatus: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [c._id, c.count]));
  return SCHEME_CATEGORIES.map((category) => ({
    category,
    count: map.get(category) || 0,
  }));
}

export async function getPublicSchemeBySlug(slug) {
  const doc = await Scheme.findOne({ slug, editorialStatus: 'published' }).lean();
  if (!doc) {
    throw new ApiError(404, 'SCHEME_NOT_FOUND', 'Published scheme not found.');
  }
  return serializeScheme(doc, { includeHistory: true });
}

/**
 * Stateless advisory eligibility guide.
 * Stores ZERO user answers, collects ZERO PII (no Aadhaar/bank/income numbers).
 */
export async function matchAdvisorySchemes({ tags }) {
  const docs = await Scheme.find({
    editorialStatus: 'published',
    eligibilityTags: { $in: tags },
  })
    .sort({ status: 1, createdAt: 1 })
    .limit(24)
    .lean();

  return {
    disclaimer:
      'Advisory results only — final eligibility and approvals are determined exclusively by official government authorities. No personal answers were saved.',
    storedPii: false,
    matchedCount: docs.length,
    schemes: docs.map((d) => ({
      ...serializeScheme(d),
      matchedTags: (d.eligibilityTags || []).filter((t) => tags.includes(t)),
    })),
  };
}

export async function listPublicServices(query) {
  const filter = { editorialStatus: 'published' };
  if (query.category) filter.category = query.category;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ 'title.en': rx }, { 'title.te': rx }, { 'description.en': rx }];
  }
  const items = await CitizenService.find(filter).sort({ category: 1, slug: 1 }).lean();
  return items.map(serializeService);
}

// --- RBAC Maker-Checker Editorial Workflow ---
export async function createSchemeDraft(payload, { user, req }) {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');

  const exists = await Scheme.findOne({ slug: payload.slug }).select('_id').lean();
  if (exists) throw new ApiError(409, 'SLUG_EXISTS', 'A scheme with this slug already exists.');

  const { changeSummary, ...fields } = payload;
  const created = await Scheme.create({
    ...fields,
    panchayatId: gp._id,
    editorialStatus: 'draft',
    authorId: user.id,
    version: 1,
    versionHistory: [
      {
        version: 1,
        summary: changeSummary || 'Initial scheme draft created.',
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
    action: 'scheme.created',
    resourceType: 'scheme',
    resourceId: created._id,
    afterDiff: { slug: created.slug, editorialStatus: 'draft' },
  });

  return serializeScheme(created.toObject(), { includeHistory: true });
}

export async function updateSchemeDraft(id, payload, { user, req }) {
  const doc = await Scheme.findById(id);
  if (!doc) throw new ApiError(404, 'SCHEME_NOT_FOUND', 'Scheme not found.');

  const { changeSummary, ...fields } = payload;
  Object.assign(doc, fields);
  doc.version = (doc.version || 1) + 1;
  doc.editorialStatus = 'draft';
  doc.verification.status = 'pending_verification';
  doc.versionHistory.push({
    version: doc.version,
    summary: changeSummary || 'Scheme draft updated; re-verification required.',
    editorialStatus: 'draft',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'scheme.updated',
    resourceType: 'scheme',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, version: doc.version },
  });

  return serializeScheme(doc.toObject(), { includeHistory: true });
}

export async function verifyScheme(id, { reviewNotes }, { user, req }) {
  const doc = await Scheme.findById(id);
  if (!doc) throw new ApiError(404, 'SCHEME_NOT_FOUND', 'Scheme not found.');

  if (doc.authorId && String(doc.authorId) === String(user.id)) {
    throw new ApiError(
      403,
      'SELF_VERIFICATION_BLOCKED',
      'Maker-Checker policy: the author of a scheme draft cannot independently verify it.'
    );
  }
  if (!doc.officialUrl && (!doc.sourceReferences || doc.sourceReferences.length === 0)) {
    throw new ApiError(
      400,
      'SOURCE_REQUIRED',
      'At least one official source URL is required before verifying a scheme.'
    );
  }

  doc.editorialStatus = 'verified';
  doc.verification.status = 'verified';
  doc.verification.reviewerId = user.id;
  doc.verification.reviewNotes = reviewNotes;
  doc.verification.lastVerifiedDate = new Date();
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: `Verified: ${reviewNotes}`,
    editorialStatus: 'verified',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'scheme.verified',
    resourceType: 'scheme',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, verificationStatus: 'verified' },
  });

  return serializeScheme(doc.toObject(), { includeHistory: true });
}

export async function publishScheme(id, { user, req }) {
  const doc = await Scheme.findById(id);
  if (!doc) throw new ApiError(404, 'SCHEME_NOT_FOUND', 'Scheme not found.');
  if (doc.editorialStatus !== 'verified') {
    throw new ApiError(
      400,
      'VERIFICATION_REQUIRED',
      'Scheme must be independently verified before publishing.'
    );
  }
  doc.editorialStatus = 'published';
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: 'Published to public Government Schemes Directory.',
    editorialStatus: 'published',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'scheme.published',
    resourceType: 'scheme',
    resourceId: doc._id,
    afterDiff: { slug: doc.slug, editorialStatus: 'published' },
  });

  return serializeScheme(doc.toObject(), { includeHistory: true });
}
