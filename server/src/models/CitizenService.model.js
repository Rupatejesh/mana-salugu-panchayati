import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const SERVICE_CATEGORIES = [
  'certificates',
  'ration_food',
  'pensions',
  'land_records',
  'forest_rights',
  'scholarships',
  'employment',
  'grievance_redressal',
  'rti',
  'legal_aid',
  'disability_id',
];

const citizenServiceSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: localizedTextSchema, required: true },
    category: { type: String, enum: SERVICE_CATEGORIES, required: true, index: true },
    description: { type: localizedTextSchema, required: true },
    channels: [
      {
        type: String,
        enum: ['meeseva', 'sachivalayam', 'online_portal', 'field_office', 'helpline'],
      },
    ],
    requiredDocs: [{ type: localizedTextSchema }],
    officialUrl: { type: String, default: '', trim: true },
    helpline: { type: String, default: '', trim: true },
    disclaimerRequired: { type: Boolean, default: true, immutable: true },
    editorialStatus: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'citizen_services' }
);

export const CitizenService = mongoose.model('CitizenService', citizenServiceSchema);
