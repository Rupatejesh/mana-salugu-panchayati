import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { Notification, NOTIFICATION_CATEGORIES } from '../../models/index.js';
import { getNotificationAdaptersStatus } from './deliveryAdapters.js';

const router = Router();

const listQuerySchema = z.object({
  category: z.enum(NOTIFICATION_CATEGORIES).optional(),
  unreadOnly: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const idParamSchema = z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) });

const createNotificationSchema = z
  .object({
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    wardId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .optional(),
    category: z.enum(NOTIFICATION_CATEGORIES),
    title: z.object({
      en: z.string().trim().min(2).max(160),
      te: z.string().trim().max(260).default(''),
    }),
    body: z.object({
      en: z.string().trim().min(2).max(500),
      te: z.string().trim().max(800).default(''),
    }),
    deepLink: z
      .string()
      .trim()
      .max(200)
      .refine((v) => v.startsWith('/') && !v.startsWith('//'), 'Relative internal path only.')
      .default('/portal'),
    idempotencyKey: z.string().trim().min(4).max(120).optional(),
  })
  .strict();

function serializeNotification(doc) {
  return {
    id: String(doc._id),
    category: doc.category,
    title: doc.title,
    body: doc.body,
    deepLink: doc.deepLink || '/portal',
    isRead: Boolean(doc.isRead),
    readAt: doc.readAt || null,
    deliveryChannel: doc.deliveryChannel || 'in_app',
    deliveryStatus: doc.deliveryStatus || 'delivered',
    createdAt: doc.createdAt,
  };
}

// Public non-secret channel status
router.get('/adapters', (_req, res) => {
  res.json({ success: true, data: getNotificationAdaptersStatus() });
});

// Authenticated owner-scoped notifications ONLY
router.get('/', authenticate, validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const q = req.validated.query;
    const filter = { userId: req.user.id };
    if (q.category) filter.category = q.category;
    if (q.unreadOnly) filter.isRead = false;

    const skip = (q.page - 1) * q.limit;
    const [items, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(q.limit).lean(),
      Notification.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items.map(serializeNotification),
      meta: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/unread-count', authenticate, async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user.id, isRead: false });
    res.json({ success: true, data: { unreadCount: count } });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/read',
  authenticate,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      // Strict ownership filter — prevents cross-user notification reading or probing!
      const updated = await Notification.findOneAndUpdate(
        { _id: req.validated.params.id, userId: req.user.id },
        { $set: { isRead: true, readAt: new Date() } },
        { returnDocument: 'after' }
      ).lean();

      if (!updated) {
        throw new ApiError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.');
      }
      res.json({ success: true, data: serializeNotification(updated) });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/read-all', authenticate, async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    res.json({ success: true, data: { markedRead: result.modifiedCount || 0 } });
  } catch (err) {
    next(err);
  }
});

// Staff/Admin dispatch with idempotency duplicate protection
router.post(
  '/',
  authenticate,
  authorize('community:moderate'),
  validate({ body: createNotificationSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      if (b.idempotencyKey) {
        const dup = await Notification.findOne({ idempotencyKey: b.idempotencyKey })
          .select('_id')
          .lean();
        if (dup) {
          throw new ApiError(
            409,
            'DUPLICATE_NOTIFICATION',
            'A notification with this idempotencyKey already exists.'
          );
        }
      }
      const created = await Notification.create({
        ...b,
        wardId: b.wardId || null,
        deliveryChannel: 'in_app',
        deliveryStatus: 'delivered',
      });
      res.status(201).json({ success: true, data: serializeNotification(created.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
