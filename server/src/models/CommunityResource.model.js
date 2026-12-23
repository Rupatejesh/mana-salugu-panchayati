import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const RESOURCE_DOMAINS = [
  'education',
  'youth',
  'agriculture',
  'livelihoods',
  'health',
  'women_empowerment',
  'child_welfare',
];

const optionalLocalizedTextSchema = new Schema(
  {
    en: { type: String, default: '', trim: true },
    te: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const sourceRefSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    publisher: { type: String, default: '', trim: true },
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

/**
 * Reusable bilingual community knowledge resource model covering all 7 Phase 13 domains.
 * Strictly separates general educational awareness from verified official portals & medical/legal advice.
 */
const communityResourceSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    domain: { type: String, enum: RESOURCE_DOMAINS, required: true, index: true },
    subCategory: { type: String, default: 'general', trim: true, index: true },
    resourceType: {
      type: String,
      enum: ['awareness_guide', 'roadmap', 'official_portal', 'helpline_info', 'checklist'],
      default: 'awareness_guide',
    },
    title: { type: localizedTextSchema, required: true },
    summary: { type: localizedTextSchema, required: true },
    details: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    highlights: [{ type: localizedTextSchema }],
    officialUrl: { type: String, default: '', trim: true },
    helpline: { type: String, default: '', trim: true },
    relatedSchemeSlugs: [{ type: String, trim: true, lowercase: true }],
    sourceReferences: { type: [sourceRefSchema], default: [] },
    disclaimerRequired: { type: Boolean, default: true, immutable: true },
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1, min: 1 },
    versionHistory: { type: [versionHistorySchema], default: [] },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'community_resources' }
);

communityResourceSchema.index({ domain: 1, editorialStatus: 1, subCategory: 1 });

export const CommunityResource = mongoose.model('CommunityResource', communityResourceSchema);
