import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env reliably even if Node is launched from the repository root.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PLACEHOLDER_MARKERS = ['PASTE_YOUR_', 'REPLACE_WITH_', 'your_'];

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().default(''),
  JWT_SECRET: z.string().trim().default(''),
  JWT_REFRESH_SECRET: z.string().trim().default(''),
  JWT_ACCESS_EXPIRES_IN: z.string().trim().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().trim().default('7d'),
  CLIENT_URL: z.string().trim().default('http://localhost:5173'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

const raw = parsed.data;

const isPlaceholder = (value) =>
  !value || PLACEHOLDER_MARKERS.some((marker) => value.includes(marker));

const mongoConfigured =
  !isPlaceholder(raw.MONGODB_URI) &&
  (raw.MONGODB_URI.startsWith('mongodb://') || raw.MONGODB_URI.startsWith('mongodb+srv://'));

const jwtConfigured =
  !isPlaceholder(raw.JWT_SECRET) &&
  raw.JWT_SECRET.length >= 32 &&
  !isPlaceholder(raw.JWT_REFRESH_SECRET) &&
  raw.JWT_REFRESH_SECRET.length >= 32;

// In production, refuse to boot with missing/placeholder critical configuration.
if (raw.NODE_ENV === 'production') {
  if (!mongoConfigured) {
    throw new Error('MONGODB_URI must be a valid MongoDB URI in production.');
  }
  if (!jwtConfigured) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET (>= 32 chars) are required in production.');
  }
}

export const env = Object.freeze({
  ...raw,
  isProduction: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  mongoConfigured,
  jwtConfigured,
  allowedOrigins: raw.CLIENT_URL.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  dbName: 'salugu360',
});
