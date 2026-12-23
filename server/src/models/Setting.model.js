import mongoose from 'mongoose';

const { Schema } = mongoose;

const settingSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    key: { type: String, required: true, trim: true, lowercase: true },
    value: { type: Schema.Types.Mixed, required: true },
    isPublic: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'settings' }
);

settingSchema.index({ panchayatId: 1, key: 1 }, { unique: true });

export const Setting = mongoose.model('Setting', settingSchema);
