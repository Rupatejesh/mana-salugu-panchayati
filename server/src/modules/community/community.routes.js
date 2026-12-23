import { Router } from 'express';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { validate } from '../../middleware/validate.js';
import { CommunityInstitution, CommunityResource, Panchayat } from '../../models/index.js';
import {
  createResourceSchema,
  listInstitutionsQuerySchema,
  listResourcesQuerySchema,
  objectIdParamSchema,
  verifyResourceSchema,
} from './community.routes.validators.js';

const router = Router();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeResource(doc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    domain: doc.domain,
    subCategory: doc.subCategory,
    resourceType: doc.resourceType,
    title: doc.title,
    summary: doc.summary,
    details: doc.details || { en: '', te: '' },
    highlights: doc.highlights || [],
    officialUrl: doc.officialUrl || '',
    helpline: doc.helpline || '',
    relatedSchemeSlugs: doc.relatedSchemeSlugs || [],
    sourceReferences: doc.sourceReferences || [],
    disclaimerRequired: true,
    editorialStatus: doc.editorialStatus,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      reviewNotes: doc.verification?.reviewNotes || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
  };
}

// --- Public Read-Only Community Resources & Local Institution Directory ---
router.get('/resources', validate({ query: listResourcesQuerySchema }), async (req, res, next) => {
  try {
    const q = req.validated.query;
    const filter = { editorialStatus: 'published' };
    if (q.domain) filter.domain = q.domain;
    if (q.subCategory) filter.subCategory = q.subCategory;
    if (q.q) {
      const rx = new RegExp(escapeRegex(q.q), 'i');
      filter.$or = [{ 'title.en': rx }, { 'title.te': rx }, { 'summary.en': rx }];
    }
    const skip = (q.page - 1) * q.limit;
    const [items, total] = await Promise.all([
      CommunityResource.find(filter)
        .sort({ domain: 1, createdAt: 1 })
        .skip(skip)
        .limit(q.limit)
        .lean(),
      CommunityResource.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: items.map(serializeResource),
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

router.get(
  '/institutions',
  validate({ query: listInstitutionsQuerySchema }),
  async (req, res, next) => {
    try {
      const q = req.validated.query;
      const filter = { editorialStatus: 'published' };
      if (q.institutionType) filter.institutionType = q.institutionType;
      if (q.q) {
        const rx = new RegExp(escapeRegex(q.q), 'i');
        filter.$or = [{ 'name.en': rx }, { 'name.te': rx }];
      }
      const items = await CommunityInstitution.find(filter).sort({ institutionType: 1 }).lean();
      res.json({
        success: true,
        data: items.map((d) => ({
          id: String(d._id),
          slug: d.slug,
          institutionType: d.institutionType,
          name: d.name,
          servicesSummary: d.servicesSummary,
          publicAddress: d.publicAddress,
          publicPhone: d.publicPhone,
          officialUrl: d.officialUrl,
          verification: { status: d.verification?.status || 'pending_verification' },
        })),
        meta: { total: items.length, dataSource: 'mongodb' },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- RBAC Maker-Checker Content Draft / Verify / Publish ---
router.post(
  '/resources',
  authenticate,
  authorize('content:draft'),
  validate({ body: createResourceSchema }),
  async (req, res, next) => {
    try {
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');
      const exists = await CommunityResource.findOne({ slug: req.validated.body.slug })
        .select('_id')
        .lean();
      if (exists) throw new ApiError(409, 'SLUG_EXISTS', 'Resource slug already exists.');

      const created = await CommunityResource.create({
        ...req.validated.body,
        panchayatId: gp._id,
        editorialStatus: 'draft',
        authorId: req.user.id,
        version: 1,
        verification: { status: 'pending_verification' },
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'community_resource.created',
        resourceType: 'community_resource',
        resourceId: created._id,
        afterDiff: { slug: created.slug, domain: created.domain },
      });

      res.status(201).json({ success: true, data: serializeResource(created.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/resources/:id/verify',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema, body: verifyResourceSchema }),
  async (req, res, next) => {
    try {
      const doc = await CommunityResource.findById(req.validated.params.id);
      if (!doc) throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Resource not found.');
      if (doc.authorId && String(doc.authorId) === String(req.user.id)) {
        throw new ApiError(
          403,
          'SELF_VERIFICATION_BLOCKED',
          'Maker-Checker policy: author cannot self-verify their own content.'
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
        action: 'community_resource.verified',
        resourceType: 'community_resource',
        resourceId: doc._id,
        afterDiff: { slug: doc.slug, verificationStatus: 'verified' },
      });

      res.json({ success: true, data: serializeResource(doc.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
