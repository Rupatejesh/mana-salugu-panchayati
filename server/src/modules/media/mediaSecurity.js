import crypto from 'node:crypto';
import path from 'node:path';

/**
 * Media upload & URL security helpers (Phase 14).
 * Strictly blocks SVG (XSS), executables, scripts, path traversal, oversized files,
 * and SSRF targets (localhost, link-local, private RFC1918 IP ranges).
 */
export const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', { assetType: 'image', maxBytes: 5 * 1024 * 1024, ext: '.jpg' }],
  ['image/png', { assetType: 'image', maxBytes: 5 * 1024 * 1024, ext: '.png' }],
  ['image/webp', { assetType: 'image', maxBytes: 5 * 1024 * 1024, ext: '.webp' }],
  ['audio/mpeg', { assetType: 'audio', maxBytes: 20 * 1024 * 1024, ext: '.mp3' }],
  ['audio/wav', { assetType: 'audio', maxBytes: 20 * 1024 * 1024, ext: '.wav' }],
  ['video/mp4', { assetType: 'video', maxBytes: 50 * 1024 * 1024, ext: '.mp4' }],
  ['application/pdf', { assetType: 'document', maxBytes: 20 * 1024 * 1024, ext: '.pdf' }],
]);

const FORBIDDEN_EXTENSIONS = new Set([
  '.svg',
  '.svgz',
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.php',
  '.exe',
  '.bat',
  '.cmd',
  '.sh',
  '.ps1',
  '.dll',
  '.jar',
  '.scr',
]);

export function hasPathTraversal(filename) {
  if (typeof filename !== 'string' || filename.trim().length === 0) return true;
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) return true;
  if (filename.includes('\0')) return true;
  return false;
}

export function isForbiddenExtension(filename) {
  const ext = path.extname(String(filename || '')).toLowerCase();
  return FORBIDDEN_EXTENSIONS.has(ext);
}

/**
 * Verifies raw leading bytes against known binary magic signatures.
 */
export function verifyMagicBytes(mimeType, headerBytesBase64) {
  if (!headerBytesBase64 || typeof headerBytesBase64 !== 'string') return false;
  const buf = Buffer.from(headerBytesBase64, 'base64');
  if (buf.length < 4) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'image/png':
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'image/webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'audio/wav':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WAVE'
      );
    case 'audio/mpeg':
      return (
        buf.subarray(0, 3).toString('ascii') === 'ID3' ||
        (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
      );
    case 'video/mp4':
      return buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'application/pdf':
      return buf.subarray(0, 4).toString('ascii') === '%PDF';
    default:
      return false;
  }
}

export function validateUploadCandidate({ filename, mimeType, sizeBytes, headerBytesBase64 }) {
  if (hasPathTraversal(filename)) {
    return {
      ok: false,
      code: 'UNSAFE_FILENAME',
      message: 'Filename rejected: path traversal or null bytes detected.',
    };
  }
  if (isForbiddenExtension(filename)) {
    return {
      ok: false,
      code: 'FORBIDDEN_FILE_TYPE',
      message: 'SVG, HTML, script, and executable file types are strictly prohibited.',
    };
  }
  const spec = ALLOWED_MIME_TYPES.get(mimeType);
  if (!spec) {
    return {
      ok: false,
      code: 'UNSUPPORTED_MIME',
      message: `MIME type "${mimeType}" is not in the security allowlist.`,
    };
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > spec.maxBytes) {
    return {
      ok: false,
      code: 'INVALID_FILE_SIZE',
      message: `File size must be between 1 byte and ${spec.maxBytes} bytes for ${mimeType}.`,
    };
  }
  if (!verifyMagicBytes(mimeType, headerBytesBase64)) {
    return {
      ok: false,
      code: 'MAGIC_BYTE_MISMATCH',
      message: 'File signature (magic bytes) does not match the declared MIME type.',
    };
  }

  return {
    ok: true,
    assetType: spec.assetType,
    storageKey: `${spec.assetType}/${crypto.randomUUID()}${spec.ext}`,
    exifStrippedRequired: spec.assetType === 'image',
  };
}

/**
 * SSRF-safe external HTTPS URL validator (blocks private IPs, localhost, non-HTTPS schemes).
 */
export function isSafeExternalHttpsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0'
  ) {
    return false;
  }
  // Block IPv4 loopback, link-local (cloud metadata 169.254.x.x), and RFC1918 ranges
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [, a, b] = ipv4.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Storage adapter status (never prints secrets or credentials).
 */
export function getStorageAdapterStatus() {
  const configured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
  return {
    provider: configured ? 'cloudinary' : 'local_unconfigured',
    uploadsEnabled: configured,
    binaryInMongoDb: false,
    exifPolicy: 'strip_gps_and_camera_metadata_before_publish',
    svgAllowed: false,
    allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES.keys()),
  };
}
