import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const SCHEME_CATEGORIES = [
  'tribal_welfare',
  'education',
  'scholarships',
  'employment',
  'skill_development',
  'entrepreneurship',
  'agriculture',
  'housing',
  'drinking_water',
  'sanitation',
  'healthcare',
  'nutrition',
  'women_child_welfare',
  'senior_citizens',
  'persons_with_disabilities',
  'rural_development',
  'social_security',
  'forest_livelihoods',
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

const faqSchema = new Schema(
  {
    question: { type: localizedTextSchema, required: true },
    answer: { type: localizedTextSchema, required: true },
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

const schemeSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: localizedTextSchema, required: true },
    category: { type: String, enum: SCHEME_CATEGORIES, required: true },
    department: { type: String, required: true, trim: true },
    objective: { type: localizedTextSchema, required: true },
    targetBeneficiaries: {
      type: optionalLocalizedTextSchema,
      default: () => ({ en: '', te: '' }),
    },
    geographicApplicability: {
      type: optionalLocalizedTextSchema,
      default: () => ({ en: '', te: '' }),
    },
    eligibility: { type: localizedTextSchema, required: true },
    eligibilityTags: [{ type: String, trim: true, lowercase: true }],
    benefits: { type: localizedTextSchema, required: true },
    requiredDocs: [{ type: localizedTextSchema }],
    applicationProcess: { type: localizedTextSchema, required: true },
    officialUrl: { type: String, default: '', trim: true },
    helpline: { type: String, default: '', trim: true },
    openingDate: { type: Date, default: null },
    deadline: { type: Date, default: null },
    sourceReferences: { type: [sourceRefSchema], default: [] },
    faqs: { type: [faqSchema], default: [] },
    relatedSlugs: [{ type: String, trim: true, lowercase: true }],
    // Three distinct statuses per Phase 11 spec:
    // 1. Operational status (active | closed | expired | unknown)
    status: {
      type: String,
      enum: ['active', 'closed', 'expired', 'inactive', 'unverified', 'unknown'],
      default: 'unknown',
    },
    // 2. Editorial workflow status
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    keywords: [{ type: String, trim: true, lowercase: true }],
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1, min: 1 },
    versionHistory: { type: [versionHistorySchema], default: [] },
    // 3. Independent Maker-Checker verification metadata
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'schemes' }
);

schemeSchema.index({ editorialStatus: 1, category: 1, status: 1 });
schemeSchema.index({ eligibilityTags: 1 });

schemeSchema.index({ category: 1, status: 1 });
schemeSchema.index({
  'title.en': 'text',
  'title.te': 'text',
  'objective.en': 'text',
  keywords: 'text',
});

export const Scheme = mongoose.model('Scheme', schemeSchema);
