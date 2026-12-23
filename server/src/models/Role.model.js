import mongoose from 'mongoose';
import { localizedTextSchema } from './shared.schemas.js';

const { Schema } = mongoose;

const roleSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: localizedTextSchema, required: true },
    description: { type: String, default: '', trim: true },
    permissions: [{ type: String, trim: true, lowercase: true }],
    wardScoped: { type: Boolean, default: false },
    isSystemRole: { type: Boolean, default: true },
    activeInMvp: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'roles' }
);

export const Role = mongoose.model('Role', roleSchema);
