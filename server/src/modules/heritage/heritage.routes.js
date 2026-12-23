import { Router } from 'express';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { validate } from '../../middleware/validate.js';
import { CulturalEvent, HeritageArticle, Panchayat } from '../../models/index.js';
import { HERITAGE_SOURCES_REGISTRY } from '../../seeds/heritage.data.js';
import {
  createEventSchema,
  createHeritageSchema,
  listHeritageQuerySchema,
  objectIdParamSchema,
  slugParamSchema,
  verifyHeritageSchema,
  withdrawSchema,
} from './heritage.validators.js';

const router = Router();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeHeritage(doc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    recordType: doc.recordType,
    category: doc.category,
    scopeLevel: doc.scopeLevel,
    title: doc.title,
    summary: doc.summary,
    body: doc.body || { en: '', te: '' },
    etiquetteNotes: doc.etiquetteNotes || { en: '', te: '' },
    timelinePeriod: doc.timelinePeriod || '',
    languageCode: doc.languageCode || 'en-te',
    contributorAttribution: doc.contributorAttribution || '',
    transcription: doc.transcription || { en: '', te: '' },
    sourceReferences: doc.sourceReferences || [],
    relatedTags: doc.relatedTags || [],
    culturalConsentStatus: doc.culturalConsentStatus,
    involvesMinor: Boolean(doc.involvesMinor),
    withdrawalRequested: Boolean(doc.withdrawalRequested),
    editorialStatus: doc.editorialStatus,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      reviewNotes: doc.verification?.reviewNotes || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
    updatedAt: doc.updatedAt,
  };
}

// --- Static public routes FIRST (before /:slug) ---
router.get('/sources', (_req, res) => {
  res.json({ success: true, data: HERITAGE_SOURCES_REGISTRY });
});

router.get('/anthem', (_req, res) => {
  // Honest empty slot until owner supplies authorized AI-generated Telugu song, lyrics & artwork.
  res.json({
    success: true,
    data: {
      id: 'mana-salugu-official-anthem',
      audioConfigured: false,
      title: { en: 'Mana Salugu — Official Anthem', te: 'మన సలుగు — అధికారిక గీతం' },
      status: 'awaiting_owner_audio',
      rightsNotice:
        'Awaiting authorized Telugu audio, lyrics, English translation, and artwork from the project owner. Autoplay is permanently disabled.',
      autoplayAllowed: false,
      audioUrl: null,
      artworkUrl: null,
      lyrics: { te: [], en: [] },
      credits: null,
    },
  });
});

router.get('/events', async (req, res, next) => {
  try {
    const scopeLevel =
      typeof req.query.scopeLevel === 'string' &&
      ['asr_regional', 'salugu_verified', 'national_context'].includes(req.query.scopeLevel)
        ? req.query.scopeLevel
        : undefined;
    const filter = {
      editorialStatus: 'published',
      isRestricted: false,
      culturalConsentStatus: { $nin: ['restricted', 'withdrawn'] },
      ...(scopeLevel ? { scopeLevel } : {}),
    };
    const items = await CulturalEvent.find(filter).sort({ eventDate: 1 }).limit(50).lean();
    res.json({
      success: true,
      data: items.map((ev) => ({
        id: String(ev._id),
        slug: ev.slug,
        title: ev.title,
        description: ev.description,
        scopeLevel: ev.scopeLevel,
        eventDate: ev.eventDate,
        endDate: ev.endDate,
        organizer: ev.organizer,
        locationText: ev.locationText,
        sourceUrl: ev.sourceUrl,
        culturalConsentStatus: ev.culturalConsentStatus,
        verification: { status: ev.verification?.status || 'pending_verification' },
      })),
      meta: { total: items.length, dataSource: 'mongodb' },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/articles', validate({ query: listHeritageQuerySchema }), async (req, res, next) => {
  try {
    const q = req.validated.query;
    const filter = {
      editorialStatus: 'published',
      isRestricted: false,
      withdrawalRequested: false,
      culturalConsentStatus: { $nin: ['restricted', 'withdrawn'] },
    };
    if (q.recordType) filter.recordType = q.recordType;
    if (q.category) filter.category = q.category;
    if (q.scopeLevel) filter.scopeLevel = q.scopeLevel;
    if (q.q) {
      const rx = new RegExp(escapeRegex(q.q), 'i');
      filter.$or = [{ 'title.en': rx }, { 'title.te': rx }, { 'summary.en': rx }];
    }
    const skip = (q.page - 1) * q.limit;
    const [items, total] = await Promise.all([
      HeritageArticle.find(filter)
        .sort({ recordType: 1, createdAt: 1 })
        .skip(skip)
        .limit(q.limit)
        .lean(),
      HeritageArticle.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: items.map(serializeHeritage),
      meta: {
        page: q.page,
        limit: q.limit,
        total,
        totalPages: Math.ceil(total / q.limit),
        dataSource: 'mongodb',
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/articles/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
  try {
    const doc = await HeritageArticle.findOne({
      slug: req.validated.params.slug,
      editorialStatus: 'published',
      isRestricted: false,
      withdrawalRequested: false,
      culturalConsentStatus: { $nin: ['restricted', 'withdrawn'] },
    }).lean();
    if (!doc) throw new ApiError(404, 'HERITAGE_NOT_FOUND', 'Public heritage record not found.');
    res.json({ success: true, data: serializeHeritage(doc) });
  } catch (err) {
    next(err);
  }
});

// --- RBAC Maker-Checker & Consent Withdrawal Routes ---
router.post(
  '/articles',
  authenticate,
  authorize('content:draft'),
  validate({ body: createHeritageSchema }),
  async (req, res, next) => {
    try {
      const body = req.validated.body;
      if (body.involvesMinor && !body.guardianConsentRef) {
        throw new ApiError(
          400,
          'GUARDIAN_CONSENT_REQUIRED',
          'Content involving minors requires a documented guardianConsentRef.'
        );
      }
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');
      const dup = await HeritageArticle.findOne({ slug: body.slug }).select('_id').lean();
      if (dup) throw new ApiError(409, 'SLUG_EXISTS', 'Heritage slug already exists.');

      const created = await HeritageArticle.create({
        ...body,
        panchayatId: gp._id,
        editorialStatus: 'draft',
        authorId: req.user.id,
        version: 1,
        verification: { status: 'pending_verification', lastVerifiedDate: null },
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'heritage.created',
        resourceType: 'heritage_article',
        resourceId: created._id,
        afterDiff: { slug: created.slug, isRestricted: created.isRestricted },
      });
      res.status(201).json({ success: true, data: serializeHeritage(created.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/verify',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema, body: verifyHeritageSchema }),
  async (req, res, next) => {
    try {
      const doc = await HeritageArticle.findById(req.validated.params.id);
      if (!doc) throw new ApiError(404, 'HERITAGE_NOT_FOUND', 'Heritage record not found.');
      if (doc.authorId && String(doc.authorId) === String(req.user.id)) {
        throw new ApiError(
          403,
          'SELF_VERIFICATION_BLOCKED',
          'Maker-Checker policy: author cannot independently verify their own record.'
        );
      }
      if (doc.isRestricted || doc.withdrawalRequested) {
        throw new ApiError(
          400,
          'RESTRICTED_OR_WITHDRAWN',
          'Restricted or withdrawn cultural records cannot be verified for public display.'
        );
      }
      doc.editorialStatus = 'verified';
      doc.verification.status = 'verified';
      doc.verification.reviewerId = req.user.id;
      doc.verification.reviewNotes = req.validated.body.reviewNotes;
      doc.verification.lastVerifiedDate = new Date();
      await doc.save();

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'heritage.verified',
        resourceType: 'heritage_article',
        resourceId: doc._id,
        afterDiff: { slug: doc.slug, verificationStatus: 'verified' },
      });
      res.json({ success: true, data: serializeHeritage(doc.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/publish',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const doc = await HeritageArticle.findById(req.validated.params.id);
      if (!doc) throw new ApiError(404, 'HERITAGE_NOT_FOUND', 'Heritage record not found.');
      if (
        doc.isRestricted ||
        doc.withdrawalRequested ||
        doc.culturalConsentStatus === 'withdrawn'
      ) {
        throw new ApiError(
          403,
          'CONSENT_BLOCKS_PUBLISH',
          'Restricted or withdrawn cultural material cannot be published.'
        );
      }
      if (doc.editorialStatus !== 'verified') {
        throw new ApiError(
          400,
          'VERIFICATION_REQUIRED',
          'Record must be verified before publishing.'
        );
      }
      doc.editorialStatus = 'published';
      await doc.save();
      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'heritage.published',
        resourceType: 'heritage_article',
        resourceId: doc._id,
        afterDiff: { slug: doc.slug, editorialStatus: 'published' },
      });
      res.json({ success: true, data: serializeHeritage(doc.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/withdraw',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema, body: withdrawSchema }),
  async (req, res, next) => {
    try {
      const doc = await HeritageArticle.findById(req.validated.params.id);
      if (!doc) throw new ApiError(404, 'HERITAGE_NOT_FOUND', 'Heritage record not found.');
      doc.withdrawalRequested = true;
      doc.culturalConsentStatus = 'withdrawn';
      doc.editorialStatus = 'withdrawn';
      await doc.save();
      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'heritage.withdrawn',
        resourceType: 'heritage_article',
        resourceId: doc._id,
        afterDiff: { slug: doc.slug, reason: req.validated.body.reason },
      });
      res.json({ success: true, data: serializeHeritage(doc.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/events',
  authenticate,
  authorize('content:draft'),
  validate({ body: createEventSchema }),
  async (req, res, next) => {
    try {
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');
      const dup = await CulturalEvent.findOne({ slug: req.validated.body.slug })
        .select('_id')
        .lean();
      if (dup) throw new ApiError(409, 'SLUG_EXISTS', 'Event slug already exists.');
      const created = await CulturalEvent.create({
        ...req.validated.body,
        panchayatId: gp._id,
        eventDate: new Date(req.validated.body.eventDate),
        endDate: req.validated.body.endDate ? new Date(req.validated.body.endDate) : null,
        editorialStatus: 'draft',
        authorId: req.user.id,
        verification: { status: 'pending_verification' },
      });
      res
        .status(201)
        .json({ success: true, data: { id: String(created._id), slug: created.slug } });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
