import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { validate } from '../../middleware/validate.js';
import {
  GeographicFeature,
  GIS_FEATURE_TYPES,
  Panchayat,
  validateGeoJsonGeometry,
} from '../../models/index.js';

const router = Router();

const listGisQuerySchema = z.object({
  featureType: z.enum(GIS_FEATURE_TYPES).optional(),
  scopeLevel: z.enum(['asr_regional_reference', 'salugu_verified']).optional(),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  q: z.string().trim().max(100).optional(),
});

const createFeatureSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  featureType: z.enum(GIS_FEATURE_TYPES),
  scopeLevel: z.enum(['asr_regional_reference', 'salugu_verified']).default('salugu_verified'),
  name: z.object({
    en: z.string().trim().min(2).max(200),
    te: z.string().trim().max(300).default(''),
  }),
  description: z
    .object({
      en: z.string().trim().max(1000).default(''),
      te: z.string().trim().max(1500).default(''),
    })
    .optional(),
  geometry: z
    .object({
      type: z.enum(['Point', 'LineString', 'Polygon']),
      coordinates: z.unknown(),
    })
    .refine(validateGeoJsonGeometry, {
      message:
        'Invalid WGS84 GeoJSON geometry ([longitude, latitude] required; polygons must close).',
    }),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  sourceReference: z.string().trim().min(3).max(300),
  accuracyMeta: z.string().trim().max(200).optional(),
  isSensitive: z.boolean().default(false),
  publicVisibility: z.boolean().default(true),
});

const idParamSchema = z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) });
const verifySchema = z.object({ reviewNotes: z.string().trim().min(5).max(1000) });

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/summary', async (_req, res, next) => {
  try {
    const publicFilter = {
      editorialStatus: 'published',
      publicVisibility: true,
      isSensitive: false,
    };
    const [totalPublic, boundaryCount, localCount] = await Promise.all([
      GeographicFeature.countDocuments(publicFilter),
      GeographicFeature.countDocuments({
        ...publicFilter,
        featureType: { $in: ['gp_boundary', 'ward_boundary', 'revenue_village_boundary'] },
      }),
      GeographicFeature.countDocuments({ ...publicFilter, scopeLevel: 'salugu_verified' }),
    ]);

    res.json({
      success: true,
      data: {
        totalPublicFeatures: totalPublic,
        verifiedBoundaryFeatures: boundaryCount,
        verifiedSaluguFeatures: localCount,
        hasVerifiedSaluguBoundary: boundaryCount > 0,
        ki01Pending: true,
        wardCountConfirmed: false,
        mapProvider: {
          name: 'OpenStreetMap',
          tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          attribution: '© OpenStreetMap contributors (ODbL)',
          policyUrl: 'https://operations.osmfoundation.org/policies/tiles/',
        },
        privacyPolicy:
          'Private residences, vulnerable households, individual health records, and sacred/restricted sites are never publicly mapped.',
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/features', validate({ query: listGisQuerySchema }), async (req, res, next) => {
  try {
    const q = req.validated.query;
    const filter = {
      editorialStatus: 'published',
      publicVisibility: true,
      isSensitive: false,
    };
    if (q.featureType) filter.featureType = q.featureType;
    if (q.scopeLevel) filter.scopeLevel = q.scopeLevel;
    if (q.wardId) filter.wardId = q.wardId;
    if (q.q) {
      const rx = new RegExp(escapeRegex(q.q), 'i');
      filter.$or = [{ 'name.en': rx }, { 'name.te': rx }];
    }

    const items = await GeographicFeature.find(filter).sort({ featureType: 1 }).limit(500).lean();
    res.json({
      success: true,
      data: items.map((f) => ({
        id: String(f._id),
        slug: f.slug,
        featureType: f.featureType,
        scopeLevel: f.scopeLevel,
        name: f.name,
        description: f.description,
        geometry: f.geometry,
        wardId: f.wardId ? String(f.wardId) : null,
        sourceReference: f.sourceReference,
        accuracyMeta: f.accuracyMeta,
        verification: {
          status: f.verification?.status || 'pending_verification',
          lastVerifiedDate: f.verification?.lastVerifiedDate || null,
        },
      })),
      meta: { total: items.length, crs: 'WGS84', dataSource: 'mongodb' },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/features',
  authenticate,
  authorize('content:draft'),
  validate({ body: createFeatureSchema }),
  async (req, res, next) => {
    try {
      const body = req.validated.body;
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');
      const dup = await GeographicFeature.findOne({ slug: body.slug }).select('_id').lean();
      if (dup) throw new ApiError(409, 'SLUG_EXISTS', 'GIS feature slug already exists.');

      const created = await GeographicFeature.create({
        ...body,
        panchayatId: gp._id,
        editorialStatus: 'draft',
        authorId: req.user.id,
        verification: { status: 'pending_verification', lastVerifiedDate: null },
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'gis_feature.created',
        resourceType: 'geographic_feature',
        resourceId: created._id,
        afterDiff: {
          slug: created.slug,
          featureType: created.featureType,
          isSensitive: created.isSensitive,
        },
      });

      res.status(201).json({
        success: true,
        data: {
          id: String(created._id),
          slug: created.slug,
          editorialStatus: created.editorialStatus,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/features/:id/verify',
  authenticate,
  authorize('verification:approve'),
  validate({ params: idParamSchema, body: verifySchema }),
  async (req, res, next) => {
    try {
      const doc = await GeographicFeature.findById(req.validated.params.id);
      if (!doc) throw new ApiError(404, 'FEATURE_NOT_FOUND', 'Geographic feature not found.');
      if (doc.authorId && String(doc.authorId) === String(req.user.id)) {
        throw new ApiError(
          403,
          'SELF_VERIFICATION_BLOCKED',
          'Maker-Checker policy: author cannot independently verify their own GIS feature.'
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
        action: 'gis_feature.verified',
        resourceType: 'geographic_feature',
        resourceId: doc._id,
        afterDiff: { slug: doc.slug, verificationStatus: 'verified' },
      });
      res.json({
        success: true,
        data: { id: String(doc._id), editorialStatus: doc.editorialStatus },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
