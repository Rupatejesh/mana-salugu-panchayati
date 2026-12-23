import mongoose from 'mongoose';

const { Schema } = mongoose;

const permissionSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z_]+:[a-z_]+$/, 'Permission key must follow module:action format.'],
    },
    module: { type: String, required: true, trim: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true, collection: 'permissions' }
);

export const Permission = mongoose.model('Permission', permissionSchema);
