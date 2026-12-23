import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { authRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { getRefreshCookieOptions, REFRESH_COOKIE_NAME } from '../../utils/jwt.js';
import {
  deleteCurrentUser,
  getCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
  registerCitizen,
  requestPasswordReset,
  resetPasswordWithToken,
  updateCurrentUser,
} from './auth.service.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from './auth.validators.js';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), async (req, res) => {
  const result = await registerCitizen(req.validated.body, req);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 201);
});

router.post('/login', authRateLimiter, validate({ body: loginSchema }), async (req, res) => {
  const result = await loginUser(req.validated.body, req);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, { user: result.user, accessToken: result.accessToken });
});

router.post('/refresh', async (req, res) => {
  const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const result = await refreshSession(cookieToken);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, { user: result.user, accessToken: result.accessToken });
});

router.post('/logout', async (req, res) => {
  const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await logoutSession(cookieToken, req);
  const clearOpts = { ...getRefreshCookieOptions() };
  delete clearOpts.maxAge;
  res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
  return sendSuccess(res, { loggedOut: true });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  return sendSuccess(res, { user });
});

router.patch('/me', authenticate, validate({ body: updateProfileSchema }), async (req, res) => {
  const user = await updateCurrentUser(req.user.id, req.validated.body, req);
  return sendSuccess(res, { user });
});

router.delete('/me', authenticate, async (req, res) => {
  await deleteCurrentUser(req.user.id, req);
  const clearOpts = { ...getRefreshCookieOptions() };
  delete clearOpts.maxAge;
  res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
  return sendSuccess(res, { deleted: true });
});

router.post(
  '/forgot-password',
  authRateLimiter,
  validate({ body: forgotPasswordSchema }),
  async (req, res) => {
    await requestPasswordReset(req.validated.body.email, req);
    // Uniform response regardless of whether email exists (prevents account enumeration).
    // Email delivery remains disabled until a provider is formally authorized.
    return sendSuccess(res, {
      accepted: true,
      message:
        'If an active account matches that email, a single-use reset token request has been recorded.',
    });
  }
);

router.post(
  '/reset-password',
  authRateLimiter,
  validate({ body: resetPasswordSchema }),
  async (req, res) => {
    await resetPasswordWithToken(req.validated.body, req);
    const clearOpts = { ...getRefreshCookieOptions() };
    delete clearOpts.maxAge;
    res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
    return sendSuccess(res, { reset: true });
  }
);

export default router;
