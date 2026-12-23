import mongoose from 'mongoose';
import { localizedTextSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const NOTIFICATION_CATEGORIES = [
  'grievance_update',
  'proposal_update',
  'gram_sabha',
  'scheme_announcement',
  'development_update',
  'verification_request',
  'cultural_event',
  'public_notice',
  'emergency_awareness',
];

/**
 * In-app notification record (strictly owned per user; zero private grievance details in preview).
 */
const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null, index: true },
    category: { type: String, enum: NOTIFICATION_CATEGORIES, required: true, index: true },
    title: { type: localizedTextSchema, required: true },
    body: { type: localizedTextSchema, required: true },
    deepLink: { type: String, default: '/portal', trim: true, maxlength: 200 },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date, default: null },
    idempotencyKey: { type: String, trim: true, sparse: true, unique: true },
    deliveryChannel: {
      type: String,
      enum: ['in_app', 'email', 'sms', 'whatsapp', 'web_push'],
      default: 'in_app',
    },
    deliveryStatus: {
      type: String,
      enum: ['delivered', 'pending', 'skipped_unconfigured', 'failed'],
      default: 'delivered',
    },
  },
  { timestamps: true, collection: 'notifications' }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
