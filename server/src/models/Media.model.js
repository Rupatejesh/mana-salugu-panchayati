import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';
import { CULTURAL_CONSENT_STATUSES } from './HeritageArticle.model.js';

const { Schema } = mongoose;

export const ALBUM_CATEGORIES = [
  'heritage',
  'culture_events',
  'development',
  'nature_landscape',
  'documents',
  'anthem_media',
];

const mediaAlbumSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: { type: String, enum: ALBUM_CATEGORIES, required: true, index: true },
    title: { type: localizedTextSchema, required: true },
    description: {
      en: { type: String, default: '', trim: true },
      te: { type: String, default: '', trim: true },
    },
    isIllustrative: { type: Boolean, default: false },
    editorialStatus: {
      type: String,
      enum: ['draft', 'published', 'withdrawn', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: { type: verificationMetaSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'media_albums' }
);

export const MediaAlbum =
  mongoose.models.MediaAlbum || mongoose.model('MediaAlbum', mediaAlbumSchema);

/**
 * MediaAsset stores metadata ONLY — never large raw binaries inside MongoDB!
 */
const mediaAssetSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    albumId: { type: Schema.Types.ObjectId, ref: 'MediaAlbum', default: null, index: true },
    assetType: {
      type: String,
      enum: ['image', 'video', 'audio', 'document'],
      required: true,
      index: true,
    },
    storageProvider: {
      type: String,
      enum: ['local_unconfigured', 'cloudinary', 'external_authorized'],
      default: 'local_unconfigured',
    },
    storageKey: { type: String, required: true, unique: true, trim: true },
    publicUrl: { type: String, default: '', trim: true },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true, min: 1 },
    caption: { type: localizedTextSchema, required: true },
    photographer: { type: String, required: true, trim: true },
    license: { type: String, required: true, trim: true },
    copyrightNotice: { type: String, default: '', trim: true },
    isIllustrative: { type: Boolean, default: false },
    exifStripped: { type: Boolean, default: true },
    involvesMinor: { type: Boolean, default: false },
    guardianConsentRef: { type: String, default: '', trim: true },
    consentStatus: {
      type: String,
      enum: CULTURAL_CONSENT_STATUSES,
      default: 'pending',
      index: true,
    },
    withdrawalRequested: { type: Boolean, default: false },
    editorialStatus: {
      type: String,
      enum: ['draft', 'in_review', 'published', 'withdrawn', 'archived'],
      default: 'draft',
      index: true,
    },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: { type: verificationMetaSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'media_assets' }
);

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);
