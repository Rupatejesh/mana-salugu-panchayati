import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const representativeSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    roleTitle: { type: localizedTextSchema, required: true },
    name: { type: String, required: true, trim: true },
    termStart: { type: Date, default: null },
    termEnd: { type: Date, default: null },
    // Public/official contact only — never store private personal numbers without authorization.
    publicContact: {
      phone: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true, lowercase: true },
      officeHours: { type: String, default: '', trim: true },
    },
    isCurrent: { type: Boolean, default: true },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'representatives' }
);

representativeSchema.index({ panchayatId: 1, wardId: 1, isCurrent: 1 });

export const Representative = mongoose.model('Representative', representativeSchema);
