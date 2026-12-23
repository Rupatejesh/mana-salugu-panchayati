import mongoose from 'mongoose';

export const COMMUNITY_POST_CATEGORIES = Object.freeze([
  'village_memories',
  'festivals',
  'agriculture',
  'education',
  'youth',
  'sports',
  'development',
  'culture',
  'community_achievements',
]);

export const COMMUNITY_MEDIA_PRIVACY = Object.freeze(['public', 'citizens_only', 'private']);

export const COMMUNITY_MODERATION_STATUSES = Object.freeze([
  'pending_review',
  'approved',
  'rejected',
  'removed',
]);

export const MEDIA_REPORT_REASONS = Object.freeze([
  'inappropriate',
  'privacy_violation',
  'minor_safety',
  'copyright',
  'misinformation',
  'harassment',
  'other',
]);

const optionalTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, maxlength: 1000, default: '' },
    te: { type: String, trim: true, maxlength: 1500, default: '' },
  },
  { _id: false }
);

const communityAlbumSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      en: { type: String, trim: true, maxlength: 120, default: '' },
      te: { type: String, trim: true, maxlength: 180, default: '' },
    },
    description: { type: optionalTextSchema, default: () => ({}) },
    category: {
      type: String,
      enum: COMMUNITY_POST_CATEGORIES,
      default: 'village_memories',
      index: true,
    },
    privacy: {
      type: String,
      enum: COMMUNITY_MEDIA_PRIVACY,
      default: 'public',
    },
    coverUrl: { type: String, trim: true, maxlength: 600, default: null },
  },
  { timestamps: true, collection: 'community_albums' }
);

const communityPostSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerName: { type: String, trim: true, maxlength: 120, default: 'Community Member' },
    albumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityAlbum',
      default: null,
      index: true,
    },
    mediaType: { type: String, enum: ['image', 'video'], required: true },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'external_https_verified'],
      default: 'cloudinary',
    },
    storageKey: { type: String, trim: true, maxlength: 240, required: true },
    mediaUrl: { type: String, trim: true, maxlength: 800, required: true },
    thumbnailUrl: { type: String, trim: true, maxlength: 800, default: null },
    mimeType: { type: String, trim: true, maxlength: 80, required: true },
    sizeBytes: { type: Number, min: 1, max: 100 * 1024 * 1024, required: true },
    caption: { type: optionalTextSchema, default: () => ({}) },
    category: {
      type: String,
      enum: COMMUNITY_POST_CATEGORIES,
      required: true,
      index: true,
    },
    tags: [{ type: String, trim: true, maxlength: 40 }],
    privacy: {
      type: String,
      enum: COMMUNITY_MEDIA_PRIVACY,
      default: 'public',
      index: true,
    },
    // Clearly distinguish authentic Salugu photographs from artistic/AI visualizations.
    isAuthenticPhoto: { type: Boolean, default: true },
    attribution: { type: String, trim: true, maxlength: 240, default: '' },
    consent: {
      peopleConsentConfirmed: { type: Boolean, required: true, default: false },
      involvesMinors: { type: Boolean, default: false },
      guardianConsentConfirmed: { type: Boolean, default: false },
      exifStrippedConfirmed: { type: Boolean, default: false },
      rightsConfirmed: { type: Boolean, required: true, default: false },
    },
    moderationStatus: {
      type: String,
      enum: COMMUNITY_MODERATION_STATUSES,
      default: 'pending_review',
      index: true,
    },
    moderationNote: { type: String, trim: true, maxlength: 500, default: '' },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    moderatedAt: { type: Date, default: null },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likesCount: { type: Number, min: 0, default: 0 },
    commentsCount: { type: Number, min: 0, default: 0 },
    reportsCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true, collection: 'community_posts' }
);

communityPostSchema.index({ moderationStatus: 1, privacy: 1, category: 1, createdAt: -1 });
communityPostSchema.index({ ownerId: 1, createdAt: -1 });

const communityCommentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityPost',
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerName: { type: String, trim: true, maxlength: 120, default: 'Community Member' },
    body: { type: String, trim: true, required: true, minlength: 1, maxlength: 500 },
    moderationStatus: {
      type: String,
      enum: ['approved', 'hidden', 'removed'],
      default: 'approved',
      index: true,
    },
  },
  { timestamps: true, collection: 'community_comments' }
);

const mediaReportSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityPost',
      required: true,
      index: true,
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: { type: String, enum: MEDIA_REPORT_REASONS, required: true },
    details: { type: String, trim: true, maxlength: 600, default: '' },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'dismissed', 'action_taken'],
      default: 'open',
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'media_reports' }
);

mediaReportSchema.index({ postId: 1, reporterId: 1 }, { unique: true });

export const CommunityAlbum =
  mongoose.models.CommunityAlbum || mongoose.model('CommunityAlbum', communityAlbumSchema);
export const CommunityPost =
  mongoose.models.CommunityPost || mongoose.model('CommunityPost', communityPostSchema);
export const CommunityComment =
  mongoose.models.CommunityComment || mongoose.model('CommunityComment', communityCommentSchema);
export const MediaReport =
  mongoose.models.MediaReport || mongoose.model('MediaReport', mediaReportSchema);
