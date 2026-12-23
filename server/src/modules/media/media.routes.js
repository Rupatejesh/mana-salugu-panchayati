import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { validate } from '../../middleware/validate.js';
import { ALBUM_CATEGORIES, MediaAlbum, MediaAsset, Panchayat } from '../../models/index.js';
import {
  getStorageAdapterStatus,
  isSafeExternalHttpsUrl,
  validateUploadCandidate,
} from './mediaSecurity.js';

const router = Router();

const uploadCheckLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many upload validation requests.' },
  },
});

const validateUploadSchema = z.object({
  filename: z.string().min(1).max(200),
  mimeType: z.string().min(3).max(100),
  sizeBytes: z.number().int(),
  headerBytesBase64: z.string().min(4).max(128),
});

const createAlbumSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  category: z.enum(ALBUM_CATEGORIES),
  title: z.object({
    en: z.string().trim().min(2).max(200),
    te: z.string().trim().max(300).default(''),
  }),
  description: z
    .object({
      en: z.string().trim().max(1000).default(''),
      te: z.string().trim().max(1500).default(''),
    })
    .optional(),
  isIllustrative: z.boolean().default(false),
});

const createAssetSchema = z.object({
  albumId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  filename: z.string().min(1).max(200),
  mimeType: z.string().min(3).max(100),
  sizeBytes: z.number().int(),
  headerBytesBase64: z.string().min(4).max(128),
  publicUrl: z.string().max(500).optional(),
  caption: z.object({
    en: z.string().trim().min(2).max(300),
    te: z.string().trim().max(500).default(''),
  }),
  photographer: z.string().trim().min(2).max(150),
  license: z.string().trim().min(2).max(120),
  isIllustrative: z.boolean().default(false),
  involvesMinor: z.boolean().default(false),
  guardianConsentRef: z.string().trim().max(120).optional(),
});

const idParamSchema = z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) });
const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

// --- Public routes ---
router.get('/adapter-status', (_req, res) => {
  res.json({ success: true, data: getStorageAdapterStatus() });
});

router.get('/albums', async (req, res, next) => {
  try {
    const category =
      typeof req.query.category === 'string' && ALBUM_CATEGORIES.includes(req.query.category)
        ? req.query.category
        : undefined;
    const filter = { editorialStatus: 'published', ...(category ? { category } : {}) };
    const albums = await MediaAlbum.find(filter).sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      data: albums.map((a) => ({
        id: String(a._id),
        slug: a.slug,
        category: a.category,
        title: a.title,
        description: a.description,
        isIllustrative: Boolean(a.isIllustrative),
        verification: { status: a.verification?.status || 'pending_verification' },
      })),
      meta: { total: albums.length, dataSource: 'mongodb' },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/albums/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
  try {
    const album = await MediaAlbum.findOne({
      slug: req.validated.params.slug,
      editorialStatus: 'published',
    }).lean();
    if (!album) throw new ApiError(404, 'ALBUM_NOT_FOUND', 'Published album not found.');
    const assets = await MediaAsset.find({
      albumId: album._id,
      editorialStatus: 'published',
      withdrawalRequested: false,
      consentStatus: { $nin: ['restricted', 'withdrawn'] },
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({
      success: true,
      data: {
        id: String(album._id),
        slug: album.slug,
        category: album.category,
        title: album.title,
        description: album.description,
        isIllustrative: Boolean(album.isIllustrative),
        assets: assets.map((m) => ({
          id: String(m._id),
          assetType: m.assetType,
          publicUrl: m.publicUrl,
          caption: m.caption,
          photographer: m.photographer,
          license: m.license,
          isIllustrative: Boolean(m.isIllustrative),
          exifStripped: Boolean(m.exifStripped),
          consentStatus: m.consentStatus,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// --- Secure Media Validation & Moderation Routes ---
router.post(
  '/validate-upload',
  authenticate,
  authorize('media:write'),
  uploadCheckLimiter,
  validate({ body: validateUploadSchema }),
  (req, res) => {
    const result = validateUploadCandidate(req.validated.body);
    if (!result.ok) {
      throw new ApiError(400, result.code, result.message);
    }
    res.json({ success: true, data: result });
  }
);

router.post(
  '/albums',
  authenticate,
  authorize('media:write'),
  validate({ body: createAlbumSchema }),
  async (req, res, next) => {
    try {
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');
      const dup = await MediaAlbum.findOne({ slug: req.validated.body.slug }).select('_id').lean();
      if (dup) throw new ApiError(409, 'SLUG_EXISTS', 'Album slug already exists.');
      const album = await MediaAlbum.create({
        ...req.validated.body,
        panchayatId: gp._id,
        editorialStatus: 'draft',
        authorId: req.user.id,
        verification: { status: 'pending_verification' },
      });
      res.status(201).json({ success: true, data: { id: String(album._id), slug: album.slug } });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assets',
  authenticate,
  authorize('media:write'),
  uploadCheckLimiter,
  validate({ body: createAssetSchema }),
  async (req, res, next) => {
    try {
      const body = req.validated.body;
      const check = validateUploadCandidate({
        filename: body.filename,
        mimeType: body.mimeType,
        sizeBytes: body.sizeBytes,
        headerBytesBase64: body.headerBytesBase64,
      });
      if (!check.ok) throw new ApiError(400, check.code, check.message);
      if (body.publicUrl && !isSafeExternalHttpsUrl(body.publicUrl)) {
        throw new ApiError(
          400,
          'UNSAFE_MEDIA_URL',
          'External media URL must be valid public HTTPS (private/localhost SSRF targets blocked).'
        );
      }
      if (body.involvesMinor && !body.guardianConsentRef) {
        throw new ApiError(
          400,
          'GUARDIAN_CONSENT_REQUIRED',
          'Media involving minors requires documented guardianConsentRef.'
        );
      }
      const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
      if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');

      const asset = await MediaAsset.create({
        panchayatId: gp._id,
        albumId: body.albumId || null,
        assetType: check.assetType,
        storageProvider: body.publicUrl ? 'external_authorized' : 'local_unconfigured',
        storageKey: check.storageKey,
        publicUrl: body.publicUrl || '',
        mimeType: body.mimeType,
        sizeBytes: body.sizeBytes,
        caption: body.caption,
        photographer: body.photographer,
        license: body.license,
        isIllustrative: body.isIllustrative,
        exifStripped: check.exifStrippedRequired,
        involvesMinor: body.involvesMinor,
        guardianConsentRef: body.guardianConsentRef || '',
        consentStatus: 'pending',
        editorialStatus: 'draft',
        uploadedBy: req.user.id,
        verification: { status: 'pending_verification' },
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'media_asset.queued',
        resourceType: 'media_asset',
        resourceId: asset._id,
        afterDiff: { assetType: asset.assetType, storageKey: asset.storageKey },
      });

      res.status(201).json({
        success: true,
        data: {
          id: String(asset._id),
          storageKey: asset.storageKey,
          editorialStatus: asset.editorialStatus,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assets/:id/withdraw',
  authenticate,
  authorize('media:write'),
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const asset = await MediaAsset.findById(req.validated.params.id);
      if (!asset) throw new ApiError(404, 'ASSET_NOT_FOUND', 'Media asset not found.');
      asset.withdrawalRequested = true;
      asset.consentStatus = 'withdrawn';
      asset.editorialStatus = 'withdrawn';
      await asset.save();
      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'media_asset.withdrawn',
        resourceType: 'media_asset',
        resourceId: asset._id,
        afterDiff: { storageKey: asset.storageKey, editorialStatus: 'withdrawn' },
      });
      res.json({ success: true, data: { id: String(asset._id), editorialStatus: 'withdrawn' } });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
