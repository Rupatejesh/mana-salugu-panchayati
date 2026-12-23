import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

/**
 * 404 handler for unmatched routes (Express 5 safe — no '*' wildcard path).
 */
export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, 'ROUTE_NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error handler. Never leaks stack traces or internal secrets in production.
 */
export function errorHandler(err, req, res, _next) {
  const requestId = req.id ?? undefined;

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
      requestId,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data.',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      requestId,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid resource identifier.' },
      requestId,
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_RESOURCE',
        message: 'A record with this unique value already exists.',
      },
      requestId,
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Malformed JSON request body.' },
      requestId,
    });
  }

  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({
      success: false,
      error: { code: 'CORS_FORBIDDEN', message: 'Request origin is not permitted.' },
      requestId,
    });
  }

  req.log?.error({ errName: err?.name, errMessage: err?.message }, 'Unhandled server error');

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: env.isProduction
        ? 'An unexpected error occurred.'
        : err?.message || 'Internal error',
    },
    requestId,
  });
}
