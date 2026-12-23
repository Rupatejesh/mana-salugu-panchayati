import mongoose from 'mongoose';
import { geoPointSchema, localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const panchayatSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    tagline: {
      type: localizedTextSchema,
      default: () => ({
        en: 'Every Home. Every Voice. Every Ward.',
        te: 'ప్రతి ఇల్లు. ప్రతి స్వరం. ప్రతి వార్డు.',
      }),
    },
    secondaryTagline: {
      type: localizedTextSchema,
      default: () => ({
        en: 'Connecting Communities. Protecting Rights. Transforming Governance.',
        te: 'సమాజాలను కలుపుతూ. హక్కులను కాపాడుతూ. పాలనను మారుస్తూ.',
      }),
    },
    lgdCode: { type: String, trim: true, default: null },
    mandal: { type: localizedTextSchema, required: true },
    district: { type: localizedTextSchema, required: true },
    state: {
      type: localizedTextSchema,
      default: () => ({ en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' }),
    },
    pincode: { type: String, trim: true, default: '' },
    declaredWardCount: { type: Number, min: 1, default: null },
    isIndependentInitiative: { type: Boolean, default: true, immutable: true },
    officialGovtAffiliation: { type: Boolean, default: false },
    demographics: {
      totalPopulation: { type: Number, min: 0, default: null },
      totalHouseholds: { type: Number, min: 0, default: null },
      stPopulation: { type: Number, min: 0, default: null },
      literacyRate: { type: Number, min: 0, max: 100, default: null },
      censusYear: { type: Number, default: null },
      note: {
        type: localizedTextSchema,
        default: () => ({
          en: 'Pending official verification of GP-wide totals.',
          te: 'పంచాయతీ మొత్తం జనాభా అధికారిక ధృవీకరణ పెండింగ్‌లో ఉంది.',
        }),
      },
    },
    location: { type: geoPointSchema, default: null },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'panchayats' }
);

panchayatSchema.index({ lgdCode: 1 }, { unique: true, sparse: true });

export const Panchayat = mongoose.model('Panchayat', panchayatSchema);
