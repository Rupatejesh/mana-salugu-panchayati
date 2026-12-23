import mongoose from 'mongoose';
import { attachmentSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const grievanceHistorySchema = new Schema(
  {
    grievanceId: { type: Schema.Types.ObjectId, ref: 'Grievance', required: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    actorRole: { type: String, default: 'system', trim: true },
    action: {
      type: String,
      enum: [
        'created',
        'status_changed',
        'assigned',
        'priority_changed',
        'note_added',
        'reopened',
        'escalated',
        'feedback_submitted',
      ],
      required: true,
    },
    fromStatus: { type: String, default: null },
    toStatus: { type: String, default: null },
    note: { type: String, default: '', trim: true, maxlength: 2000 },
    // Internal staff notes MUST be stripped before returning to citizens/guests.
    isInternal: { type: Boolean, default: false },
    attachments: { type: [attachmentSchema], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'grievance_histories' }
);

grievanceHistorySchema.index({ grievanceId: 1, createdAt: 1 });

export const GrievanceHistory = mongoose.model('GrievanceHistory', grievanceHistorySchema);
