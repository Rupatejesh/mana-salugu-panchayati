import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Persistent daily AI provider quota counter.
 * Ensures daily free-tier limits survive server restarts and stay atomic
 * across concurrent requests (using conditional $inc with $lt).
 */
const aiQuotaUsageSchema = new Schema(
  {
    day: { type: String, required: true, unique: true, trim: true },
    provider: { type: String, required: true, default: 'gemini', trim: true, lowercase: true },
    count: { type: Number, required: true, default: 0, min: 0 },
    limit: { type: Number, required: true, min: 1 },
    lastUsedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'ai_quota_usage' }
);

export const AiQuotaUsage = mongoose.model('AiQuotaUsage', aiQuotaUsageSchema);
