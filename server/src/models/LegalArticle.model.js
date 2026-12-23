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

const faqItemSchema = new Schema(
  {
    question: { type: localizedTextSchema, required: true },
    answer: { type: localizedTextSchema, required: true },
  },
  { _id: false }
);

const caseStudySchema = new Schema(
  {
    title: { type: localizedTextSchema, required: true },
    scenario: { type: localizedTextSchema, required: true },
    awarenessTakeaway: { type: localizedTextSchema, required: true },
    isIllustrative: { type: Boolean, default: true },
  },
  { _id: false }
);

const timelineItemSchema = new Schema(
  {
    year: { type: String, required: true, trim: true },
    label: { type: localizedTextSchema, required: true },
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

const legalArticleSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: localizedTextSchema, required: true },
    category: {
      type: String,
      enum: [
        'constitutional_safeguards',
        'land_protection',
        'forest_rights',
        'gram_sabha_powers',
        'self_governance',
        'education_employment',
        'social_justice',
        'legal_aid',
        'transparency_rti',
        'women_children_rights',
        'cultural_preservation',
      ],
      required: true,
    },
    provisionType: {
      type: String,
      enum: ['constitution', 'statute', 'regulation', 'rules', 'overview'],
      required: true,
    },
    statutoryRef: { type: String, required: true, trim: true },
    articleNumbers: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    jurisdiction: { type: String, default: 'India', trim: true },
    commencementDate: { type: String, default: '', trim: true },
    amendmentStatus: { type: String, default: '', trim: true },
    simpleExplanation: { type: localizedTextSchema, required: true },
    practicalExample: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    applicability: { type: localizedTextSchema, required: true },
    limitations: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    authorityToApproach: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    documentsMayBeRequired: { type: [localizedTextSchema], default: [] },
    caseStudies: { type: [caseStudySchema], default: [] },
    timeline: { type: [timelineItemSchema], default: [] },
    faqs: { type: [faqItemSchema], default: [] },
    relatedSlugs: { type: [String], default: [] },
    responsibleInstitution: { type: String, default: '', trim: true },
    sourceIds: [{ type: Schema.Types.ObjectId, ref: 'LegalSource' }],
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1, min: 1 },
    versionHistory: { type: [versionHistorySchema], default: [] },
    featured: { type: Boolean, default: false },
    disclaimerRequired: { type: Boolean, default: true, immutable: true },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'legal_articles' }
);

legalArticleSchema.index({ category: 1, 'verification.status': 1 });
legalArticleSchema.index({ editorialStatus: 1, category: 1, provisionType: 1 });
legalArticleSchema.index({ tags: 1 });
legalArticleSchema.index({
  'title.en': 'text',
  'title.te': 'text',
  statutoryRef: 'text',
  'simpleExplanation.en': 'text',
  'simpleExplanation.te': 'text',
  tags: 'text',
});

export const LegalArticle = mongoose.model('LegalArticle', legalArticleSchema);
