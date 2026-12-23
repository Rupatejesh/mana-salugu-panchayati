import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { Panchayat, Role, User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { hashValue, verifyHashedToken } from '../../utils/trackingCode.js';
import { recordAuditLog } from '../../middleware/audit.js';

function formatUserResponse(userDoc, roleDoc) {
  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName,
    email: userDoc.email,
    phone: userDoc.phone || '',
    preferredLang: userDoc.preferredLang,
    status: userDoc.status,
    assignedWardIds: (userDoc.assignedWardIds || []).map((id) => String(id)),
    consent: {
      privacyAcceptedAt: userDoc.consent?.privacyAcceptedAt || null,
      emailUpdates: Boolean(userDoc.consent?.emailUpdates),
    },
    role: {
      key: roleDoc.key,
      name: roleDoc.name,
      permissions: roleDoc.permissions || [],
      wardScoped: Boolean(roleDoc.wardScoped),
    },
    lastLoginAt: userDoc.lastLoginAt || null,
    createdAt: userDoc.createdAt,
  };
}

async function issueSessionTokens(userDoc, roleDoc) {
  const jti = crypto.randomUUID();
  const accessToken = signAccessToken({ userId: String(userDoc._id), roleKey: roleDoc.key });
  const refreshToken = signRefreshToken({ userId: String(userDoc._id), jti });
  const refreshTokenHash = hashValue(refreshToken);

  await User.updateOne(
    { _id: userDoc._id },
    { $set: { refreshTokenHash, lastLoginAt: new Date() } }
  );

  return { accessToken, refreshToken };
}

export async function registerCitizen(payload, req) {
  const [citizenRole, panchayat, existing] = await Promise.all([
    Role.findOne({ key: 'citizen' }).lean(),
    Panchayat.findOne({ slug: 'salugu' }).select('_id').lean(),
    User.findOne({ email: payload.email }).select('_id').lean(),
  ]);

  if (!citizenRole || !panchayat) {
    throw new ApiError(
      503,
      'FOUNDATION_NOT_SEEDED',
      'System roles or Panchayat profile are not initialized.'
    );
  }
  if (existing) {
    throw new ApiError(409, 'DUPLICATE_RESOURCE', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(payload.password, env.BCRYPT_SALT_ROUNDS);

  // Role is HARD-CODED to `citizen` — never derived from client input.
  const user = await User.create({
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone || '',
    passwordHash,
    roleId: citizenRole._id,
    panchayatId: panchayat._id,
    assignedWardIds: [],
    preferredLang: payload.preferredLang || 'te',
    status: 'active',
    consent: {
      privacyAcceptedAt: new Date(),
      emailUpdates: Boolean(payload.emailUpdates),
    },
  });

  const tokens = await issueSessionTokens(user, citizenRole);

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: citizenRole.key,
    action: 'auth.register',
    resourceType: 'user',
    resourceId: user._id,
    afterDiff: { preferredLang: user.preferredLang, emailUpdates: user.consent.emailUpdates },
  });

  return {
    user: formatUserResponse(user, citizenRole),
    ...tokens,
  };
}

export async function loginUser(payload, req) {
  const user = await User.findOne({ email: payload.email })
    .select('+passwordHash')
    .populate('roleId', 'key name permissions wardScoped');

  // Always run bcrypt compare against a dummy hash if user missing to reduce timing leaks.
  const dummyHash = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8lR8x3T6m6H1M2cL0hE4qW6Z1k0R5G';
  const passwordValid = await bcrypt.compare(payload.password, user?.passwordHash || dummyHash);

  if (!user || !passwordValid || user.status !== 'active' || !user.roleId) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const tokens = await issueSessionTokens(user, user.roleId);

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: user.roleId.key,
    action: 'auth.login',
    resourceType: 'user',
    resourceId: user._id,
  });

  return {
    user: formatUserResponse(user, user.roleId),
    ...tokens,
  };
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new ApiError(401, 'REFRESH_REQUIRED', 'Refresh token is missing.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
  }

  const user = await User.findById(decoded.sub)
    .select('+refreshTokenHash')
    .populate('roleId', 'key name permissions wardScoped');

  if (!user || user.status !== 'active' || !user.roleId || !user.refreshTokenHash) {
    throw new ApiError(401, 'SESSION_REVOKED', 'Session has been revoked.');
  }

  if (!verifyHashedToken(refreshToken, user.refreshTokenHash)) {
    // Possible refresh token replay — revoke active session immediately.
    await User.updateOne({ _id: user._id }, { $set: { refreshTokenHash: null } });
    throw new ApiError(401, 'TOKEN_REUSE_DETECTED', 'Session invalidated for security.');
  }

  const tokens = await issueSessionTokens(user, user.roleId);
  return {
    user: formatUserResponse(user, user.roleId),
    ...tokens,
  };
}

export async function logoutSession(refreshToken, req) {
  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await User.updateOne({ _id: decoded.sub }, { $set: { refreshTokenHash: null } });
      await recordAuditLog({
        req,
        actorId: decoded.sub,
        actorRole: req?.user?.role?.key || 'user',
        action: 'auth.logout',
        resourceType: 'user',
        resourceId: decoded.sub,
      });
    } catch {
      // Clear cookie cleanly even if refresh token was expired/invalid.
    }
  }
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId).populate('roleId', 'key name permissions wardScoped');
  if (!user || user.status !== 'active' || !user.roleId) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }
  return formatUserResponse(user, user.roleId);
}

export async function updateCurrentUser(userId, updates, req) {
  const allowed = {};
  if (updates.fullName !== undefined) allowed.fullName = updates.fullName;
  if (updates.phone !== undefined) allowed.phone = updates.phone;
  if (updates.preferredLang !== undefined) allowed.preferredLang = updates.preferredLang;
  if (updates.emailUpdates !== undefined) allowed['consent.emailUpdates'] = updates.emailUpdates;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowed },
    { returnDocument: 'after', runValidators: true }
  ).populate('roleId', 'key name permissions wardScoped');

  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: user.roleId.key,
    action: 'auth.profile_updated',
    resourceType: 'user',
    resourceId: user._id,
    afterDiff: Object.keys(allowed),
  });

  return formatUserResponse(user, user.roleId);
}

/**
 * Self-service account deletion & PII anonymization (aligned with India DPDP Act 2023).
 */
export async function deleteCurrentUser(userId, req) {
  const anonymizedSuffix = crypto.randomBytes(8).toString('hex');
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        fullName: 'Deleted User',
        email: `deleted-${anonymizedSuffix}@deleted.invalid`,
        phone: '',
        status: 'deleted',
        refreshTokenHash: null,
        passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10),
        'consent.emailUpdates': false,
      },
    },
    { returnDocument: 'after' }
  );

  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: req?.user?.role?.key || 'user',
    action: 'auth.account_deleted_dpdp',
    resourceType: 'user',
    resourceId: user._id,
  });
}

const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Generates a single-use, 15-minute expiring CSPRNG reset token and stores ONLY its SHA-256 hash.
 * Always returns no user-existence clue at the HTTP layer to prevent account enumeration.
 * Never sends unauthorized emails or logs plaintext tokens.
 */
export async function requestPasswordReset(email, req) {
  const user = await User.findOne({ email, status: 'active' }).select('_id roleId').lean();
  if (!user) {
    return { issued: false };
  }

  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashValue(rawToken);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    }
  );

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: 'user',
    action: 'auth.password_reset_requested',
    resourceType: 'user',
    resourceId: user._id,
    afterDiff: { expiresAt: expiresAt.toISOString() },
  });

  // Return token strictly to internal caller (e.g., future approved email adapter or isolated test).
  // HTTP route MUST NOT expose rawToken in JSON responses.
  return { issued: true, rawToken, expiresAt };
}

/**
 * Validates a hashed single-use reset token, updates password with bcrypt,
 * clears reset fields, and revokes all active refresh sessions.
 */
export async function resetPasswordWithToken({ token, newPassword }, req) {
  const tokenHash = hashValue(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    status: 'active',
  })
    .select('+passwordResetTokenHash +passwordResetExpiresAt')
    .populate('roleId', 'key');

  if (
    !user ||
    !user.passwordResetTokenHash ||
    !user.passwordResetExpiresAt ||
    user.passwordResetExpiresAt.getTime() < Date.now() ||
    !verifyHashedToken(token, user.passwordResetTokenHash)
  ) {
    throw new ApiError(400, 'INVALID_RESET_TOKEN', 'Reset token is invalid or has expired.');
  }

  const passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        refreshTokenHash: null,
      },
    }
  );

  await recordAuditLog({
    req,
    actorId: user._id,
    actorRole: user.roleId?.key || 'user',
    action: 'auth.password_reset_completed',
    resourceType: 'user',
    resourceId: user._id,
  });

  return { reset: true };
}
