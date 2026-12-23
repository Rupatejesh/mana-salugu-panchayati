import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const fundingSourceSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    sourceType: {
      type: String,
      enum: [
        'own_source',
        'central_finance_commission',
        'state_finance_commission',
        'mgnrega',
        'gpdp',
        'tribal_welfare',
        'itda',
        'district_state',
        'other',
      ],
      required: true,
    },
    officialPortalUrl: { type: String, default: '', trim: true },
    description: { type: localizedTextSchema, required: true },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'funding_sources' }
);

export const FundingSource = mongoose.model('FundingSource', fundingSourceSchema);
