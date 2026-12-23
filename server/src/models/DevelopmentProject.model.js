import mongoose from 'mongoose';
import {
  attachmentSchema,
  geoPointSchema,
  localizedTextSchema,
  verificationMetaSchema,
} from './shared.schemas.js';

const { Schema } = mongoose;

export const PROJECT_CATEGORIES = [
  'roads_transport',
  'drinking_water',
  'sanitation_drainage',
  'education_infra',
  'healthcare_infra',
  'electricity_solar',
  'street_lighting',
  'housing',
  'agriculture_irrigation',
  'forest_environment',
  'mgnrega_works',
  'tribal_community_infra',
  'anganwadi_infra',
  'digital_connectivity',
  'youth_sports_infra',
  'disaster_resilience',
  'livelihood_dev',
  'other',
];

const LEGACY_CATEGORIES = [
  'water',
  'roads',
  'drainage',
  'sanitation',
  'electricity',
  'buildings',
  'education',
  'health',
  'livelihood',
];

const optionalLocalizedTextSchema = new Schema(
  {
    en: { type: String, default: '', trim: true },
    te: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const paiseField = {
  type: Number,
  min: 0,
  default: null,
  validate: {
    validator: (v) => v === null || Number.isSafeInteger(v),
    message: 'Financial amounts must be exact integer paise or null.',
  },
};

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

const developmentProjectSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    slug: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    projectRef: { type: String, default: '', trim: true },
    scope: { type: String, enum: ['gp', 'ward'], default: 'ward' },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null },
    title: { type: localizedTextSchema, required: true },
    description: { type: optionalLocalizedTextSchema, default: () => ({ en: '', te: '' }) },
    category: {
      type: String,
      enum: [...PROJECT_CATEGORIES, ...LEGACY_CATEGORIES],
      required: true,
    },
    financialYear: { type: String, required: true, trim: true }, // Indian FY April–March e.g. '2026-27'
    fundingSourceId: { type: Schema.Types.ObjectId, ref: 'FundingSource', default: null },
    fundingSourceName: { type: String, default: '', trim: true },
    implementingDept: { type: String, default: '', trim: true },
    adminSanctionRef: { type: String, default: '', trim: true },
    techSanctionRef: { type: String, default: '', trim: true },
    // Exact integer paise — `null` means unknown/pending verification (NEVER convert to ₹0!).
    proposedPaise: paiseField,
    sanctionedPaise: paiseField,
    allocatedPaise: paiseField,
    releasedPaise: paiseField,
    committedPaise: paiseField,
    expenditurePaise: paiseField,
    refundPaise: paiseField,
    reconciledBalancePaise: paiseField,
    // Legacy numeric fields preserved for backward compatibility
    approvedBudget: { type: Number, min: 0, default: null },
    sanctionedAmount: { type: Number, min: 0, default: null },
    allocatedAmount: { type: Number, min: 0, default: null },
    releasedAmount: { type: Number, min: 0, default: null },
    actualExpenditure: { type: Number, min: 0, default: null },
    startDate: { type: Date, default: null },
    expectedEndDate: { type: Date, default: null },
    actualStartDate: { type: Date, default: null },
    actualEndDate: { type: Date, default: null },
    progressPercent: { type: Number, min: 0, max: 100, default: null },
    status: {
      type: String,
      enum: ['planned', 'sanctioned', 'in_progress', 'on_hold', 'completed', 'cancelled'],
      default: 'planned',
    },
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    contractorPublicInfo: { type: String, default: '', trim: true },
    relatedResolutionIds: [{ type: Schema.Types.ObjectId, ref: 'Resolution' }],
    beforePhotos: { type: [attachmentSchema], default: [] },
    afterPhotos: { type: [attachmentSchema], default: [] },
    documents: { type: [attachmentSchema], default: [] },
    location: { type: geoPointSchema, default: null },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1, min: 1 },
    versionHistory: { type: [versionHistorySchema], default: [] },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'development_projects' }
);

developmentProjectSchema.index({ panchayatId: 1, wardId: 1, financialYear: 1, status: 1 });
developmentProjectSchema.index({ editorialStatus: 1, category: 1, financialYear: 1 });

export const DevelopmentProject = mongoose.model('DevelopmentProject', developmentProjectSchema);
