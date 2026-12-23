import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { openApiSpec } from './config/openapi.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { sanitizeBody } from './middleware/sanitize.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import systemRoutes from './modules/system/system.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import wardsRoutes from './modules/wards/wards.routes.js';
import grievancesRoutes from './modules/grievances/grievances.routes.js';
import legalRoutes from './modules/legal/legal.routes.js';
import governanceRoutes from './modules/governance/governance.routes.js';
import schemesRoutes from './modules/schemes/schemes.routes.js';
import developmentRoutes from './modules/development/development.routes.js';
import communityRoutes from './modules/community/community.routes.js';
import heritageRoutes from './modules/heritage/heritage.routes.js';
import mediaRoutes from './modules/media/media.routes.js';
import gisRoutes from './modules/gis/gis.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import searchRoutes from './modules/search/search.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';
import communityMediaRoutes from './modules/communityMedia/communityMedia.routes.js';
import connectRoutes from './modules/connect/connect.routes.js';
import publicPanchayatRoutes from './modules/public/panchayat.routes.js';

export function createApp() {
  const app = express();

  // Disable X-Powered-By and prepare cleanly for reverse proxies in production.
  app.disable('x-powered-by');
  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  // Request correlation ID & structured HTTP logging (credentials redacted in logger config).
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.headers['x-request-id'] || crypto.randomUUID(),
    })
  );

  // Security headers — explicit strict CSP in production (KI-04 hardened); relaxed only for non-prod /api-docs.
  app.use(
    helmet({
      contentSecurityPolicy: env.isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              imgSrc: [
                "'self'",
                'data:',
                'https://*.tile.openstreetmap.org',
                'https://res.cloudinary.com',
              ],
              mediaSrc: ["'self'", 'https:', 'https://res.cloudinary.com'],
              connectSrc: ["'self'", 'ws:', 'wss:', ...env.allowedOrigins],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
              upgradeInsecureRequests: [],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
    })
  );

  // Strict CORS allowlist driven by CLIENT_URL.
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true); // curl / server-to-server / Postman
        if (env.allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      exposedHeaders: [
        'X-TTS-Provider',
        'X-TTS-Voice',
        'X-TTS-Sample-Rate',
        'X-TTS-Latency-Ms',
        'X-TTS-Consumes-Gemini-Quota',
        'X-TTS-Raw-Mode',
        'X-TTS-Rules-Applied',
        'X-TTS-Sentence-Silence',
      ],
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(sanitizeBody);

  // Minimal root pointer
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'SALUGU 360° API',
        version: '1.0.0-rc.1',
        health: '/api/v1/health',
        docs: '/api-docs',
      },
    });
  });

  // Swagger / OpenAPI docs
  if (!env.isProduction) {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  }

  // Versioned REST API (/api/v1)
  app.use('/api/v1', apiRateLimiter);
  app.use('/api/v1', systemRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', usersRoutes);
  app.use('/api/v1/wards', wardsRoutes);
  app.use('/api/v1/grievances', grievancesRoutes);
  app.use('/api/v1/legal', legalRoutes);
  app.use('/api/v1/governance', governanceRoutes);
  app.use('/api/v1/schemes', schemesRoutes);
  app.use('/api/v1/development', developmentRoutes);
  app.use('/api/v1/community', communityRoutes);
  app.use('/api/v1/heritage', heritageRoutes);
  app.use('/api/v1/media', mediaRoutes);
  app.use('/api/v1/gis', gisRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/search', searchRoutes);
  app.use('/api/v1/notifications', notificationsRoutes);
  app.use('/api/v1/ai', aiRoutes);
  app.use('/api/v1/community-media', communityMediaRoutes);
  app.use('/api/v1/connect', connectRoutes);
  app.use('/api/v1/public', publicPanchayatRoutes);

  // 404 & centralized error handler (Express 5 safe)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
