import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const wardSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    wardNumber: { type: Number, required: true, min: 1 },
    name: { type: localizedTextSchema, required: true },
    habitations: [{ type: String, trim: true }],
    // Only store verified official GeoJSON polygons; leave null until verified.
    geoBoundary: {
      type: {
        type: String,
        enum: ['Polygon', 'MultiPolygon'],
      },
      coordinates: { type: Array },
    },
    // Aggregate statistics only — NEVER store private household rosters.
    aggregateStats: {
      households: { type: Number, min: 0, default: null },
      population: { type: Number, min: 0, default: null },
      note: { type: String, default: 'Pending official verification', trim: true },
    },
    infrastructureSummary: {
      schools: { type: Number, min: 0, default: null },
      anganwadis: { type: Number, min: 0, default: null },
      waterPoints: { type: Number, min: 0, default: null },
      streetlights: { type: Number, min: 0, default: null },
      roadConditionNote: { type: String, default: '', trim: true },
    },
    priorities: [{ type: localizedTextSchema }],
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'wards' }
);

wardSchema.index({ panchayatId: 1, wardNumber: 1 }, { unique: true });

export const Ward = mongoose.model('Ward', wardSchema);
