import crypto from 'node:crypto';

/**
 * Generates a unique human-readable tracking code (e.g., SLG-2026-482913).
 * Uses CSPRNG digits to avoid predictable sequential enumeration.
 */
export function generateTrackingCode(prefix = 'SLG', date = new Date()) {
  const year = date.getUTCFullYear();
  const suffix = crypto.randomInt(100000, 1000000);
  return `${prefix}-${year}-${suffix}`;
}

/**
 * Generates a cryptographically secure one-time lookup PIN/token for guest grievance tracking.
 * Show this ONCE to the citizen and store only its SHA-256 hash in MongoDB.
 */
export function generateLookupToken(byteLength = 12) {
  return crypto.randomBytes(byteLength).toString('base64url');
}

/**
 * Deterministic SHA-256 hash for lookup tokens and anonymized IP logs.
 */
export function hashValue(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

/**
 * Timing-safe verification of a plaintext lookup token against a stored SHA-256 hex hash.
 */
export function verifyHashedToken(candidate, storedHash) {
  if (!candidate || !storedHash || typeof storedHash !== 'string') return false;
  const candidateHash = hashValue(candidate);
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
