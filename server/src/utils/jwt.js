import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

export const REFRESH_COOKIE_NAME = 'salugu360_refresh';

function assertJwtConfigured() {
  if (!env.jwtConfigured) {
    throw new ApiError(
      503,
      'AUTH_NOT_CONFIGURED',
      'Authentication secrets are not configured on this server.'
    );
  }
}

export function signAccessToken(payload) {
  assertJwtConfigured();
  return jwt.sign({ sub: payload.userId, role: payload.roleKey, type: 'access' }, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

export function signRefreshToken(payload) {
  assertJwtConfigured();
  return jwt.sign(
    { sub: payload.userId, type: 'refresh', jti: payload.jti },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
}

export function verifyAccessToken(token) {
  assertJwtConfigured();
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

export function verifyRefreshToken(token) {
  assertJwtConfigured();
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

export function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}
