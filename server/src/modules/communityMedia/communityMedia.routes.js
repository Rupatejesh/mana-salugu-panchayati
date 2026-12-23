import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import {
  CommunityAlbum,
  CommunityComment,
  CommunityPost,
  MediaReport,
  COMMUNITY_POST_CATEGORIES,
  COMMUNITY_MEDIA_PRIVACY,
  MEDIA_REPORT_REASONS,
} from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { isSafeExternalHttpsUrl } from '../media/mediaSecurity.js';

const router = Router();

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_MIME = ['video/mp4', 'video/webm'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 60 * 1024 * 1024; // 60 MB

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many media requests. Please try again later.' },
  },
});

export function getCloudinaryStatus() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || '';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';
  const configured = Boolean(cloudName && apiKey && apiSecret);
  return {
    provider: 'cloudinary',
    configured,
    cloudName: configured ? cloudName : null,
    maxImageBytes: MAX_IMAGE_BYTES,
    maxVideoBytes: MAX_VIDEO_BYTES,
    allowedImageMime: ALLOWED_IMAGE_MIME,
    allowedVideoMime: ALLOWED_VIDEO_MIME,
    statusNote: configured
      ? 'Cloudinary signed uploads configured.'
      : 'Storage provider not configured. Live file uploads remain honestly disabled until CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are set in server/.env.',
  };
}

const signUploadSchema = z
  .object({
    mediaType: z.enum(['image', 'video']),
    mimeType: z.string().trim().max(80),
    sizeBytes: z.coerce.number().int().min(1).max(MAX_VIDEO_BYTES),
    category: z.enum(COMMUNITY_POST_CATEGORIES),
  })
  .strict();

const albumCreateSchema = z
  .object({
    title: z
      .object({
        en: z.string().trim().max(120).default(''),
        te: z.string().trim().max(180).default(''),
      })
      .refine((v) => v.en.length >= 2 || v.te.length >= 2, {
        message: 'Provide an English or Telugu album title.',
      }),
    description: z
      .object({
        en: z.string().trim().max(1000).default(''),
        te: z.string().trim().max(1500).default(''),
      })
      .optional(),
    category: z.enum(COMMUNITY_POST_CATEGORIES).default('village_memories'),
    privacy: z.enum(COMMUNITY_MEDIA_PRIVACY).default('public'),
  })
  .strict();

const postCreateSchema = z
  .object({
    albumId: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i)
      .nullable()
      .optional(),
    mediaType: z.enum(['image', 'video']),
    mediaUrl: z.string().trim().min(8).max(800),
    thumbnailUrl: z.string().trim().max(800).nullable().optional(),
    storageKey: z.string().trim().min(4).max(240),
    mimeType: z.string().trim().max(80),
    sizeBytes: z.coerce.number().int().min(1).max(MAX_VIDEO_BYTES),
    caption: z
      .object({
        en: z.string().trim().max(1000).default(''),
        te: z.string().trim().max(1500).default(''),
      })
      .refine((v) => v.en.length >= 2 || v.te.length >= 2, {
        message: 'Provide a caption in Telugu or English.',
      }),
    category: z.enum(COMMUNITY_POST_CATEGORIES),
    tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    privacy: z.enum(COMMUNITY_MEDIA_PRIVACY).default('public'),
    isAuthenticPhoto: z.boolean().default(true),
    attribution: z.string().trim().max(240).default(''),
    consent: z
      .object({
        peopleConsentConfirmed: z.boolean(),
        involvesMinors: z.boolean().default(false),
        guardianConsentConfirmed: z.boolean().default(false),
        exifStrippedConfirmed: z.boolean().default(false),
        rightsConfirmed: z.boolean(),
      })
      .strict(),
  })
  .strict();

const postUpdateSchema = z
  .object({
    caption: z
      .object({
        en: z.string().trim().max(1000).default(''),
        te: z.string().trim().max(1500).default(''),
      })
      .optional(),
    category: z.enum(COMMUNITY_POST_CATEGORIES).optional(),
    privacy: z.enum(COMMUNITY_MEDIA_PRIVACY).optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
  })
  .strict();

const commentSchema = z
  .object({
    body: z.string().trim().min(1).max(500),
  })
  .strict();

const reportSchema = z
  .object({
    reason: z.enum(MEDIA_REPORT_REASONS),
    details: z.string().trim().max(600).default(''),
  })
  .strict();

const moderateSchema = z
  .object({
    status: z.enum(['approved', 'rejected', 'removed']),
    note: z.string().trim().max(500).default(''),
  })
  .strict();

function isStaffModerator(user) {
  const perms = user?.role?.permissions || [];
  return (
    perms.includes('media:manage') ||
    perms.includes('moderation:manage') ||
    ['super_admin', 'panchayat_admin', 'content_manager'].includes(user?.role?.key)
  );
}

function validateMediaSpec(mediaType, mimeType, sizeBytes) {
  if (mediaType === 'image') {
    if (!ALLOWED_IMAGE_MIME.includes(mimeType)) {
      throw new ApiError(400, 'INVALID_IMAGE_TYPE', 'Only JPEG, PNG, and WebP images are allowed.');
    }
    if (sizeBytes > MAX_IMAGE_BYTES) {
      throw new ApiError(400, 'FILE_TOO_LARGE', 'Images must be 10 MB or smaller.');
    }
  } else {
    if (!ALLOWED_VIDEO_MIME.includes(mimeType)) {
      throw new ApiError(400, 'INVALID_VIDEO_TYPE', 'Only MP4 and WebM videos are allowed.');
    }
    if (sizeBytes > MAX_VIDEO_BYTES) {
      throw new ApiError(400, 'FILE_TOO_LARGE', 'Videos must be 60 MB or smaller.');
    }
  }
}

function serializePost(doc, viewerId = null) {
  const likedByArr = Array.isArray(doc.likedBy) ? doc.likedBy.map(String) : [];
  return {
    id: String(doc._id),
    ownerId: String(doc.ownerId),
    ownerName: doc.ownerName,
    albumId: doc.albumId ? String(doc.albumId) : null,
    mediaType: doc.mediaType,
    mediaUrl: doc.mediaUrl,
    thumbnailUrl: doc.thumbnailUrl || null,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    caption: doc.caption,
    category: doc.category,
    tags: doc.tags || [],
    privacy: doc.privacy,
    isAuthenticPhoto: Boolean(doc.isAuthenticPhoto),
    attribution: doc.attribution || '',
    moderationStatus: doc.moderationStatus,
    likesCount: doc.likesCount || 0,
    likedByMe: viewerId ? likedByArr.includes(String(viewerId)) : false,
    commentsCount: doc.commentsCount || 0,
    reportsCount: doc.reportsCount || 0,
    createdAt: doc.createdAt,
  };
}

// --- Public Status & Categories ---
router.get('/status', (_req, res) => {
  res.json({
    success: true,
    data: {
      categories: COMMUNITY_POST_CATEGORIES,
      storage: getCloudinaryStatus(),
    },
  });
});

// --- Public / Citizen Feed (only approved; enforces privacy!) ---
router.get('/posts', async (req, res, next) => {
  try {
    const category =
      typeof req.query.category === 'string' &&
      COMMUNITY_POST_CATEGORIES.includes(req.query.category)
        ? req.query.category
        : null;
    const albumId =
      typeof req.query.albumId === 'string' && /^[a-f\d]{24}$/i.test(req.query.albumId)
        ? req.query.albumId
        : null;
    const page = Math.max(
      1,
      Math.min(100, Number.parseInt(String(req.query.page || '1'), 10) || 1)
    );
    const limit = Math.max(
      1,
      Math.min(36, Number.parseInt(String(req.query.limit || '18'), 10) || 18)
    );

    const filter = { moderationStatus: 'approved', privacy: 'public' };
    if (category) filter.category = category;
    if (albumId) filter.albumId = albumId;

    const [items, total] = await Promise.all([
      CommunityPost.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      CommunityPost.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        items: items.map((d) => serializePost(d, null)),
        pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
      },
    });
  } catch (err) {
    next(err);
  }
});

// --- Authenticated Own & Citizens-Only Feed ---
router.get('/mine', authenticate, async (req, res, next) => {
  try {
    const items = await CommunityPost.find({ ownerId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({
      success: true,
      data: { items: items.map((d) => serializePost(d, req.user.id)) },
    });
  } catch (err) {
    next(err);
  }
});

// --- Public Albums ---
router.get('/albums', async (_req, res, next) => {
  try {
    const albums = await CommunityAlbum.find({ privacy: 'public' })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({
      success: true,
      data: {
        items: albums.map((a) => ({
          id: String(a._id),
          title: a.title,
          description: a.description,
          category: a.category,
          privacy: a.privacy,
          coverUrl: a.coverUrl || null,
          createdAt: a.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/albums',
  authenticate,
  writeLimiter,
  validate({ body: albumCreateSchema }),
  async (req, res, next) => {
    try {
      const album = await CommunityAlbum.create({
        ownerId: req.user.id,
        ...req.validated.body,
      });
      res.status(201).json({
        success: true,
        data: {
          id: String(album._id),
          title: album.title,
          category: album.category,
          privacy: album.privacy,
          createdAt: album.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- Signed Cloudinary Upload Endpoint (honestly returns 503 if unconfigured!) ---
router.post(
  '/uploads/sign',
  authenticate,
  writeLimiter,
  validate({ body: signUploadSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      validateMediaSpec(b.mediaType, b.mimeType, b.sizeBytes);

      const status = getCloudinaryStatus();
      if (!status.configured) {
        throw new ApiError(
          503,
          'STORAGE_NOT_CONFIGURED',
          'Cloudinary storage is not configured on this server. Uploads remain disabled until credentials are set in server/.env.'
        );
      }

      const timestamp = Math.floor(Date.now() / 1000);
      const folder = `salugu360/community/${b.category}`;
      const publicId = `${Date.now()}-${crypto.randomUUID()}`;
      const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
      const signature = crypto
        .createHash('sha1')
        .update(`${paramsToSign}${process.env.CLOUDINARY_API_SECRET}`)
        .digest('hex');

      res.json({
        success: true,
        data: {
          cloudName: process.env.CLOUDINARY_CLOUD_NAME,
          apiKey: process.env.CLOUDINARY_API_KEY,
          timestamp,
          folder,
          publicId,
          resourceType: b.mediaType,
          signature,
          uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(
            process.env.CLOUDINARY_CLOUD_NAME
          )}/${b.mediaType}/upload`,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- Create Post (strict consent, minor safeguard, SSRF check, starts pending_review!) ---
router.post(
  '/posts',
  authenticate,
  writeLimiter,
  validate({ body: postCreateSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      validateMediaSpec(b.mediaType, b.mimeType, b.sizeBytes);

      if (!b.consent.rightsConfirmed || !b.consent.peopleConsentConfirmed) {
        throw new ApiError(
          400,
          'CONSENT_REQUIRED',
          'Explicit rights and identifiable-person consent confirmations are required before submitting media.'
        );
      }
      if (b.consent.involvesMinors && !b.consent.guardianConsentConfirmed) {
        throw new ApiError(
          400,
          'GUARDIAN_CONSENT_REQUIRED',
          'Parent or legal guardian consent is mandatory before submitting media involving minors.'
        );
      }
      if (b.storageKey.includes('..') || b.storageKey.includes('\\')) {
        throw new ApiError(400, 'INVALID_STORAGE_KEY', 'Unsafe storage key rejected.');
      }
      if (!isSafeExternalHttpsUrl(b.mediaUrl)) {
        throw new ApiError(400, 'UNSAFE_MEDIA_URL', 'Media URL must be a valid public HTTPS URL.');
      }
      if (b.thumbnailUrl && !isSafeExternalHttpsUrl(b.thumbnailUrl)) {
        throw new ApiError(
          400,
          'UNSAFE_THUMBNAIL_URL',
          'Thumbnail URL must be a valid public HTTPS URL.'
        );
      }

      const post = await CommunityPost.create({
        ownerId: req.user.id,
        ownerName: req.user.fullName || 'Community Member',
        albumId: b.albumId || null,
        mediaType: b.mediaType,
        storageProvider: b.mediaUrl.includes('res.cloudinary.com')
          ? 'cloudinary'
          : 'external_https_verified',
        storageKey: b.storageKey,
        mediaUrl: b.mediaUrl,
        thumbnailUrl: b.thumbnailUrl || null,
        mimeType: b.mimeType,
        sizeBytes: b.sizeBytes,
        caption: b.caption,
        category: b.category,
        tags: b.tags || [],
        privacy: b.privacy,
        isAuthenticPhoto: b.isAuthenticPhoto,
        attribution: b.attribution,
        consent: b.consent,
        // Citizen submissions ALWAYS enter moderation queue before appearing publicly!
        moderationStatus: 'pending_review',
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'community_media.created',
        resourceType: 'community_post',
        resourceId: String(post._id),
        afterDiff: {
          category: post.category,
          privacy: post.privacy,
          involvesMinors: post.consent.involvesMinors,
          moderationStatus: post.moderationStatus,
        },
      });

      res.status(201).json({ success: true, data: serializePost(post, req.user.id) });
    } catch (err) {
      next(err);
    }
  }
);

// --- Edit / Delete Own Post ---
router.patch(
  '/posts/:id',
  authenticate,
  writeLimiter,
  validate({ body: postUpdateSchema }),
  async (req, res, next) => {
    try {
      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
      }
      const post = await CommunityPost.findById(req.params.id);
      if (!post) throw new ApiError(404, 'POST_NOT_FOUND', 'Post not found.');
      if (String(post.ownerId) !== String(req.user.id) && !isStaffModerator(req.user)) {
        throw new ApiError(403, 'FORBIDDEN', 'You can only edit your own media posts.');
      }
      Object.assign(post, req.validated.body);
      await post.save();
      res.json({ success: true, data: serializePost(post, req.user.id) });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/posts/:id', authenticate, writeLimiter, async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
    }
    const post = await CommunityPost.findById(req.params.id);
    if (!post) throw new ApiError(404, 'POST_NOT_FOUND', 'Post not found.');
    if (String(post.ownerId) !== String(req.user.id) && !isStaffModerator(req.user)) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only delete your own media posts.');
    }
    await Promise.all([
      CommunityComment.deleteMany({ postId: post._id }),
      MediaReport.deleteMany({ postId: post._id }),
      post.deleteOne(),
    ]);
    await recordAuditLog({
      req,
      actorId: req.user.id,
      actorRole: req.user.role.key,
      action: 'community_media.deleted',
      resourceType: 'community_post',
      resourceId: req.params.id,
    });
    res.json({ success: true, data: { deleted: true, id: req.params.id } });
  } catch (err) {
    next(err);
  }
});

// --- Like / Unlike Approved Post ---
router.post('/posts/:id/like', authenticate, writeLimiter, async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
    }
    const post = await CommunityPost.findById(req.params.id);
    if (!post || post.moderationStatus !== 'approved') {
      throw new ApiError(404, 'POST_NOT_FOUND', 'Approved post not found.');
    }
    if (post.privacy === 'private' && String(post.ownerId) !== String(req.user.id)) {
      throw new ApiError(403, 'FORBIDDEN', 'Cannot interact with a private post.');
    }
    const uid = String(req.user.id);
    const exists = post.likedBy.map(String).includes(uid);
    if (exists) {
      post.likedBy = post.likedBy.filter((x) => String(x) !== uid);
    } else {
      post.likedBy.push(req.user.id);
    }
    post.likesCount = post.likedBy.length;
    await post.save();
    res.json({ success: true, data: { liked: !exists, likesCount: post.likesCount } });
  } catch (err) {
    next(err);
  }
});

// --- Comments on Approved Posts ---
router.get('/posts/:id/comments', async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
    }
    const post = await CommunityPost.findById(req.params.id).lean();
    if (!post || post.moderationStatus !== 'approved' || post.privacy !== 'public') {
      throw new ApiError(404, 'POST_NOT_FOUND', 'Public approved post not found.');
    }
    const comments = await CommunityComment.find({
      postId: post._id,
      moderationStatus: 'approved',
    })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();
    res.json({
      success: true,
      data: {
        items: comments.map((c) => ({
          id: String(c._id),
          ownerName: c.ownerName,
          body: c.body,
          createdAt: c.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/posts/:id/comments',
  authenticate,
  writeLimiter,
  validate({ body: commentSchema }),
  async (req, res, next) => {
    try {
      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
      }
      const post = await CommunityPost.findById(req.params.id);
      if (!post || post.moderationStatus !== 'approved') {
        throw new ApiError(404, 'POST_NOT_FOUND', 'Approved post not found.');
      }
      if (post.privacy === 'private' && String(post.ownerId) !== String(req.user.id)) {
        throw new ApiError(403, 'FORBIDDEN', 'Cannot comment on a private post.');
      }
      const comment = await CommunityComment.create({
        postId: post._id,
        ownerId: req.user.id,
        ownerName: req.user.fullName || 'Community Member',
        body: req.validated.body.body,
        moderationStatus: 'approved',
      });
      post.commentsCount = await CommunityComment.countDocuments({
        postId: post._id,
        moderationStatus: 'approved',
      });
      await post.save();
      res.status(201).json({
        success: true,
        data: {
          id: String(comment._id),
          ownerName: comment.ownerName,
          body: comment.body,
          createdAt: comment.createdAt,
          commentsCount: post.commentsCount,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- Report Inappropriate Content ---
router.post(
  '/posts/:id/report',
  authenticate,
  writeLimiter,
  validate({ body: reportSchema }),
  async (req, res, next) => {
    try {
      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
      }
      const post = await CommunityPost.findById(req.params.id);
      if (!post) throw new ApiError(404, 'POST_NOT_FOUND', 'Post not found.');

      const report = await MediaReport.findOneAndUpdate(
        { postId: post._id, reporterId: req.user.id },
        {
          $setOnInsert: {
            postId: post._id,
            reporterId: req.user.id,
            reason: req.validated.body.reason,
            details: req.validated.body.details,
            status: 'open',
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
      post.reportsCount = await MediaReport.countDocuments({ postId: post._id, status: 'open' });
      await post.save();
      res.status(201).json({
        success: true,
        data: { reported: true, reportId: String(report._id), reportsCount: post.reportsCount },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- Staff Moderation Queue ---
router.get(
  '/moderation/queue',
  authenticate,
  authorize('media:manage'),
  async (_req, res, next) => {
    try {
      const [pendingPosts, openReports] = await Promise.all([
        CommunityPost.find({ moderationStatus: 'pending_review' })
          .sort({ createdAt: 1 })
          .limit(50)
          .lean(),
        MediaReport.find({ status: 'open' }).sort({ createdAt: 1 }).limit(50).lean(),
      ]);
      res.json({
        success: true,
        data: {
          pendingPosts: pendingPosts.map((d) => serializePost(d, null)),
          openReports: openReports.map((r) => ({
            id: String(r._id),
            postId: String(r.postId),
            reason: r.reason,
            details: r.details,
            createdAt: r.createdAt,
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/moderation/posts/:id',
  authenticate,
  authorize('media:manage'),
  validate({ body: moderateSchema }),
  async (req, res, next) => {
    try {
      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        throw new ApiError(400, 'INVALID_ID', 'Invalid post ID.');
      }
      const post = await CommunityPost.findById(req.params.id);
      if (!post) throw new ApiError(404, 'POST_NOT_FOUND', 'Post not found.');
      post.moderationStatus = req.validated.body.status;
      post.moderationNote = req.validated.body.note;
      post.moderatedBy = req.user.id;
      post.moderatedAt = new Date();
      await post.save();
      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: `community_media.${post.moderationStatus}`,
        resourceType: 'community_post',
        resourceId: String(post._id),
        afterDiff: { moderationStatus: post.moderationStatus },
      });
      res.json({ success: true, data: serializePost(post, req.user.id) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
