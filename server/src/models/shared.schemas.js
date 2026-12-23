import mongoose from 'mongoose';

const { Schema } = mongoose;

export const VERIFICATION_STATUSES = [
  'verified',
  'pending_verification',
  'outdated',
  'development_sample',
  'archived',
];

/**
 * Bilingual text pair used across all public-facing collections.
 * If Telugu (`te`) is empty, the frontend displays English with a pending-translation badge.
 */
export const localizedTextSchema = new Schema(
  {
    en: { type: String, required: true, trim: true },
    te: { type: String, default: '', trim: true },
  },
  { _id: false }
);

/**
 * Verified-first provenance metadata embedded in civic records.
 */
export const verificationMetaSchema = new Schema(
  {
    status: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: 'pending_verification',
      index: true,
    },
    sourceTitle: { type: String, default: '', trim: true },
    sourceUrl: { type: String, default: '', trim: true },
    publisher: { type: String, default: '', trim: true },
    publishedDate: { type: Date, default: null },
    lastVerifiedDate: { type: Date, default: null },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewNotes: { type: String, default: '', trim: true },
    nextReviewDate: { type: Date, default: null },
  },
  { _id: false }
);

/**
 * Standard GeoJSON Point ([longitude, latitude]) — public facilities or consented pins only.
 */
export const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number],
      validate: {
        validator: (coords) =>
          Array.isArray(coords) &&
          coords.length === 2 &&
          coords[0] >= -180 &&
          coords[0] <= 180 &&
          coords[1] >= -90 &&
          coords[1] <= 90,
        message: 'Coordinates must be [longitude, latitude] within valid bounds.',
      },
    },
  },
  { _id: false }
);

/**
 * Safe validated media/document attachment metadata (stored externally, e.g., Cloudinary).
 */
export const attachmentSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '', trim: true },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true, min: 0 },
    caption: { type: String, default: '', trim: true },
  },
  { _id: false }
);
