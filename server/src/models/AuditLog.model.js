import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Append-only administrative & security audit trail.
 * Never store plaintext passwords, JWTs, or raw PII inside diffs.
 */
const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    actorRole: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    resourceType: { type: String, required: true, trim: true },
    resourceId: { type: Schema.Types.ObjectId, default: null },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null },
    beforeDiff: { type: Schema.Types.Mixed, default: null },
    afterDiff: { type: Schema.Types.Mixed, default: null },
    ipHash: { type: String, default: '', trim: true },
    userAgent: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'audit_logs' }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
