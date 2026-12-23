import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';
import { CULTURAL_CONSENT_STATUSES, HERITAGE_SCOPE_LEVELS } from './HeritageArticle.model.js';

const { Schema } = mongoose;

const culturalEventSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, required: true },
    scopeLevel: {
      type: String,
      enum: HERITAGE_SCOPE_LEVELS,
      default: 'asr_regional',
      index: true,
    },
    eventDate: { type: Date, required: true, index: true },
    endDate: { type: Date, default: null },
    organizer: { type: String, required: true, trim: true },
    locationText: { type: localizedTextSchema, required: true },
    sourceUrl: { type: String, default: '', trim: true },
    isRestricted: { type: Boolean, default: false, index: true },
    culturalConsentStatus: {
      type: String,
      enum: CULTURAL_CONSENT_STATUSES,
      default: 'pending',
    },
    editorialStatus: {
      type: String,
      enum: ['draft', 'verified', 'published', 'withdrawn', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: { type: verificationMetaSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'cultural_events' }
);

export const CulturalEvent =
  mongoose.models.CulturalEvent || mongoose.model('CulturalEvent', culturalEventSchema);
