import mongoose from 'mongoose';
import { VERIFICATION_STATUSES } from './shared.schemas.js';

const { Schema } = mongoose;

const verificationRecordSchema = new Schema(
  {
    entityType: {
      type: String,
      enum: [
        'panchayat',
        'ward',
        'representative',
        'scheme',
        'legal_article',
        'development_project',
        'announcement',
        'gram_sabha',
        'other',
      ],
      required: true,
    },
    entityId: { type: Schema.Types.ObjectId, required: true },
    sourceTitle: { type: String, default: '', trim: true },
    sourceUrl: { type: String, default: '', trim: true },
    status: { type: String, enum: VERIFICATION_STATUSES, default: 'pending_verification' },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    notes: { type: String, default: '', trim: true, maxlength: 2000 },
    checkedAt: { type: Date, default: null },
    nextReviewDate: { type: Date, default: null },
  },
  { timestamps: true, collection: 'verification_records' }
);

verificationRecordSchema.index({ entityType: 1, entityId: 1 });
verificationRecordSchema.index({ status: 1, nextReviewDate: 1 });

export const VerificationRecord = mongoose.model('VerificationRecord', verificationRecordSchema);
