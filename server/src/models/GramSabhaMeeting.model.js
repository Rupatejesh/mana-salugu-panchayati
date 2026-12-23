import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const optionalLocalizedTextSchema = new Schema(
  {
    en: { type: String, default: '', trim: true },
    te: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const agendaItemSchema = new Schema(
  {
    order: { type: Number, required: true, min: 1 },
    title: { type: localizedTextSchema, required: true },
    notes: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
  },
  { _id: false }
);

const publicDocumentSchema = new Schema(
  {
    title: { type: localizedTextSchema, required: true },
    url: { type: String, required: true, trim: true },
    docType: {
      type: String,
      enum: ['notice', 'agenda', 'minutes', 'resolution', 'action_taken', 'audit_report', 'gpdp'],
      default: 'notice',
    },
    version: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

const versionHistorySchema = new Schema(
  {
    version: { type: Number, required: true, min: 1 },
    summary: { type: String, required: true, trim: true },
    editorialStatus: { type: String, default: 'draft', trim: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

export const MEETING_TYPES = ['ordinary', 'special', 'pesa', 'social_audit', 'gpdp'];
export const MEETING_STATUSES = ['scheduled', 'completed', 'adjourned', 'cancelled'];

const gramSabhaMeetingSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    meetingNumber: { type: String, required: true, trim: true },
    title: { type: localizedTextSchema, required: true },
    meetingType: { type: String, enum: MEETING_TYPES, default: 'ordinary', index: true },
    financialYear: { type: String, required: true, trim: true, index: true },
    scheduledDate: { type: Date, required: true, index: true },
    timeLabel: { type: String, default: '', trim: true },
    venue: { type: localizedTextSchema, required: true },
    agendaItems: { type: [agendaItemSchema], default: [] },
    minutesSummary: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    publicDocuments: { type: [publicDocumentSchema], default: [] },
    status: { type: String, enum: MEETING_STATUSES, default: 'scheduled', index: true },
    editorialStatus: {
      type: String,
      enum: ['draft', 'approved', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1, min: 1 },
    versionHistory: { type: [versionHistorySchema], default: [] },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'gram_sabha_meetings' }
);

gramSabhaMeetingSchema.index({ panchayatId: 1, meetingNumber: 1 }, { unique: true });
gramSabhaMeetingSchema.index({ editorialStatus: 1, scheduledDate: -1 });

export const GramSabhaMeeting = mongoose.model('GramSabhaMeeting', gramSabhaMeetingSchema);
