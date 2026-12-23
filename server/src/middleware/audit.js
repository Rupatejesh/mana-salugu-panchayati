import { AuditLog } from '../models/index.js';
import { hashValue } from '../utils/trackingCode.js';
import { logger } from '../config/logger.js';

/**
 * Appends a tamper-evident audit entry without storing raw IP PII or credentials.
 * Never crashes the primary user flow if logging fails.
 */
export async function recordAuditLog({
  req,
  actorId = null,
  actorRole = 'anonymous',
  action,
  resourceType,
  resourceId = null,
  wardId = null,
  beforeDiff = null,
  afterDiff = null,
}) {
  try {
    const rawIp = req?.ip || req?.socket?.remoteAddress || '';
    await AuditLog.create({
      actorId: actorId || req?.user?.id || null,
      actorRole: actorRole || req?.user?.role?.key || 'anonymous',
      action,
      resourceType,
      resourceId,
      wardId,
      beforeDiff,
      afterDiff,
      ipHash: rawIp ? hashValue(rawIp) : '',
      userAgent: String(req?.headers?.['user-agent'] || '').slice(0, 300),
    });
  } catch (err) {
    logger.warn({ errName: err.name, errMessage: err.message, action }, 'Failed to write AuditLog');
  }
}
