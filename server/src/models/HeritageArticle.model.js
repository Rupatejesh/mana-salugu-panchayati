import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const HERITAGE_RECORD_TYPES = ['heritage', 'culture', 'oral_history', 'tourism'];

export const HERITAGE_SCOPE_LEVELS = ['asr_regional', 'salugu_verified', 'national_context'];

export const CULTURAL_CONSENT_STATUSES = [
  'not_applicable',
  'pending',
  'obtained',
  'restricted',
  'withdrawn',
];

const optionalLocalizedSchema = new Schema(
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

const versionEntrySchema = new Schema(
  {
    version: { type: Number, required: true },
    summary: { type: String, default: '', trim: true },
    editorialStatus: { type: String, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

/**
 * Unified Digital Heritage, Culture, Oral History & Responsible Tourism record.
 * Strictly separates:
 *   1. `verification.status` (source verification)
 *   2. `culturalConsentStatus` (community/contributor consent)
 *   3. `editorialStatus` (publication state)
 * Sacred/restricted items (`isRestricted: true`) or withdrawn items are NEVER returned publicly.
 */
const heritageArticleSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    recordType: {
      type: String,
      enum: HERITAGE_RECORD_TYPES,
      required: true,
      index: true,
    },
    category: { type: String, required: true, trim: true, index: true },
    scopeLevel: {
      type: String,
      enum: HERITAGE_SCOPE_LEVELS,
      default: 'asr_regional',
      index: true,
    },
    title: { type: localizedTextSchema, required: true },
    summary: { type: localizedTextSchema, required: true },
    body: { type: optionalLocalizedSchema, default: () => ({ en: '', te: '' }) },
    etiquetteNotes: { type: optionalLocalizedSchema, default: () => ({ en: '', te: '' }) },
    timelinePeriod: { type: String, default: '', trim: true },
    languageCode: { type: String, default: 'en-te', trim: true },
    contributorAttribution: { type: String, default: '', trim: true },
    transcription: { type: optionalLocalizedSchema, default: () => ({ en: '', te: '' }) },
    sourceReferences: { type: [sourceRefSchema], default: [] },
    relatedTags: { type: [String], default: [] },

    // Cultural Consent & Minor Safeguards
    culturalConsentStatus: {
      type: String,
      enum: CULTURAL_CONSENT_STATUSES,
      default: 'pending',
      index: true,
    },
    consentRecordRef: { type: String, default: '', trim: true },
    isRestricted: { type: Boolean, default: false, index: true },
    involvesMinor: { type: Boolean, default: false },
    guardianConsentRef: { type: String, default: '', trim: true },
    withdrawalRequested: { type: Boolean, default: false },

    // Editorial & Verification Metadata
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'verified', 'published', 'withdrawn', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1 },
    versionHistory: { type: [versionEntrySchema], default: [] },
    verification: { type: verificationMetaSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'heritage_articles' }
);

heritageArticleSchema.index({ editorialStatus: 1, isRestricted: 1, recordType: 1, scopeLevel: 1 });
heritageArticleSchema.index({ 'title.en': 'text', 'title.te': 'text', 'summary.en': 'text' });

export const HeritageArticle =
  mongoose.models.HeritageArticle || mongoose.model('HeritageArticle', heritageArticleSchema);
