import mongoose from 'mongoose';
import { verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const PROPOSAL_CATEGORIES = [
  'water',
  'roads',
  'sanitation',
  'education',
  'health',
  'agriculture_livelihoods',
  'women_child',
  'tribal_welfare',
  'youth_employment',
  'environment',
  'governance',
  'other',
];

export const PROPOSAL_TYPES = [
  'suggestion',
  'development_proposal',
  'feedback',
  'discussion_topic',
];

const communityProposalSchema = new Schema(
  {
    trackingCode: { type: String, required: true, unique: true, trim: true },
    lookupTokenHash: { type: String, default: '', select: false },
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null, index: true },
    category: { type: String, enum: PROPOSAL_CATEGORIES, default: 'other', index: true },
    proposalType: { type: String, enum: PROPOSAL_TYPES, default: 'suggestion' },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    isGuest: { type: Boolean, default: true },
    privacyAccepted: { type: Boolean, required: true },
    // Informal digital participation is NEVER a legally binding Gram Sabha decision.
    isBindingGramSabhaDecision: { type: Boolean, default: false, immutable: true },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'forwarded_to_gpdp', 'addressed', 'archived'],
      default: 'submitted',
      index: true,
    },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'flagged', 'hidden'],
      default: 'pending',
      index: true,
    },
    staffResponse: {
      text: { type: String, default: '', trim: true },
      respondedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
      respondedAt: { type: Date, default: null },
    },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'community_proposals' }
);

communityProposalSchema.index({ moderationStatus: 1, category: 1, createdAt: -1 });

export const CommunityProposal = mongoose.model('CommunityProposal', communityProposalSchema);
