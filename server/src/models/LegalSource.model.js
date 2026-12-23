import mongoose from 'mongoose';

const { Schema } = mongoose;

const legalSourceSchema = new Schema(
  {
    slug: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    officialUrl: { type: String, required: true, trim: true },
    publisher: { type: String, required: true, trim: true },
    actNumber: { type: String, default: '', trim: true },
    year: { type: Number, min: 1800, max: 2100, default: null },
    jurisdiction: { type: String, default: 'India', trim: true },
    commencementDate: { type: String, default: '', trim: true },
    amendmentStatus: { type: String, default: '', trim: true },
    sourceStatus: {
      type: String,
      enum: ['verified_primary', 'pending_verification', 'archived'],
      default: 'pending_verification',
    },
    documentType: {
      type: String,
      enum: [
        'constitution',
        'central_act',
        'state_act',
        'regulation',
        'rules',
        'judgment',
        'circular',
        'official_guide',
      ],
      required: true,
    },
    lastCheckedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'legal_sources' }
);

legalSourceSchema.index({ year: -1, publisher: 1 });

export const LegalSource = mongoose.model('LegalSource', legalSourceSchema);
