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

export const RESOLUTION_CATEGORIES = [
  'water',
  'roads',
  'sanitation',
  'education',
  'health',
  'livelihoods',
  'land_forest',
  'welfare',
  'environment',
  'social_audit',
  'other',
];

export const RESOLUTION_IMPLEMENTATION_STATUSES = [
  'proposed',
  'in_progress',
  'completed',
  'deferred',
  'pending_verification',
];

const resolutionSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    meetingId: { type: Schema.Types.ObjectId, ref: 'GramSabhaMeeting', default: null, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null, index: true },
    resolutionNumber: { type: String, required: true, trim: true },
    financialYear: { type: String, required: true, trim: true, index: true },
    category: { type: String, enum: RESOLUTION_CATEGORIES, default: 'other', index: true },
    title: { type: localizedTextSchema, required: true },
    summary: { type: localizedTextSchema, required: true },
    implementationStatus: {
      type: String,
      enum: RESOLUTION_IMPLEMENTATION_STATUSES,
      default: 'pending_verification',
      index: true,
    },
    actionTakenNote: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    documentUrl: { type: String, default: '', trim: true },
    isOfficialDecision: { type: Boolean, default: false },
    editorialStatus: {
      type: String,
      enum: ['draft', 'approved', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'resolutions' }
);

resolutionSchema.index({ panchayatId: 1, resolutionNumber: 1 }, { unique: true });

export const Resolution = mongoose.model('Resolution', resolutionSchema);
