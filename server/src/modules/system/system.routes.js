import { Router } from 'express';
import { getDatabaseStatus } from '../../config/db.js';
import { env } from '../../config/env.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

/**
 * GET /api/v1/health
 * Lightweight liveness & DB readiness check. Safe to expose publicly.
 */
router.get('/health', (_req, res) => {
  const database = getDatabaseStatus();
  sendSuccess(res, {
    status: 'ok',
    service: 'salugu360-api',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database,
  });
});

/**
 * GET /api/v1/status
 * Non-sensitive platform runtime & phase readiness summary.
 */
router.get('/status', (_req, res) => {
  const database = getDatabaseStatus();
  sendSuccess(res, {
    project: 'SALUGU 360°',
    phase: 'Phase 20 — Release Candidate v1.0.0-rc.1 (Grand Launch Preparation)',
    version: '1.0.0-rc.1',
    environment: env.NODE_ENV,
    nodeVersion: process.version,
    isIndependentInitiative: true,
    readiness: {
      api: true,
      databaseConfigured: database.configured,
      databaseConnected: database.ready,
      jwtConfigured: env.jwtConfigured,
      swaggerDocs: '/api-docs',
    },
    database,
    timestamp: new Date().toISOString(),
  });
});

export default router;
