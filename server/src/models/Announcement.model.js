import mongoose from 'mongoose';
import { attachmentSchema, localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const announcementSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null },
    type: {
      type: String,
      enum: ['notice', 'news', 'emergency'],
      default: 'notice',
      required: true,
    },
    title: { type: localizedTextSchema, required: true },
    body: { type: localizedTextSchema, required: true },
    isPinned: { type: Boolean, default: false },
    expiresAt: { type: Date, default: null },
    attachments: { type: [attachmentSchema], default: [] },
    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'announcements' }
);

announcementSchema.index({ panchayatId: 1, type: 1, isPinned: -1, createdAt: -1 });
announcementSchema.index({ wardId: 1, createdAt: -1 });

export const Announcement = mongoose.model('Announcement', announcementSchema);
