import pino from 'pino';
import { env } from './env.js';

/**
 * Structured JSON logger with automatic redaction of credentials, cookies, and tokens.
 * Never log raw MONGODB_URI, passwords, or JWT strings.
 */
export const logger = pino({
  level: env.isTest ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.MONGODB_URI',
      '*.JWT_SECRET',
      '*.JWT_REFRESH_SECRET',
    ],
    censor: '[REDACTED]',
  },
  base: {
    service: 'salugu360-api',
    env: env.NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
