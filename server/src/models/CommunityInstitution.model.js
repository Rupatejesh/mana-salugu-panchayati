import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const INSTITUTION_TYPES = [
  'school',
  'skill_centre',
  'agriculture_centre',
  'healthcare',
  'anganwadi',
  'shg_support',
  'government_office',
  'itda',
  'community_org',
];

/**
 * Local Community Institution Directory.
 * Remains honestly EMPTY in live Atlas until verified actual Salugu records are supplied.
 */
const communityInstitutionSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    institutionType: { type: String, enum: INSTITUTION_TYPES, required: true, index: true },
    name: { type: localizedTextSchema, required: true },
    servicesSummary: { type: localizedTextSchema, default: () => ({ en: '', te: '' }) },
    publicAddress: { type: String, default: '', trim: true },
    publicPhone: { type: String, default: '', trim: true },
    officialUrl: { type: String, default: '', trim: true },
    editorialStatus: {
      type: String,
      enum: ['draft', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'community_institutions' }
);

export const CommunityInstitution = mongoose.model(
  'CommunityInstitution',
  communityInstitutionSchema
);
