import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Verifies the Bearer JWT access token and attaches sanitized user + role context to `req.user`.
 */
export async function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication token is required.'));
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication token is missing.'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return next(new ApiError(401, 'INVALID_TOKEN', 'Access token is invalid or expired.'));
  }

  const user = await User.findById(decoded.sub)
    .populate('roleId', 'key name permissions wardScoped')
    .lean();

  if (!user || user.status !== 'active' || !user.roleId) {
    return next(new ApiError(401, 'ACCOUNT_UNAVAILABLE', 'Account is not active.'));
  }

  req.user = {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    panchayatId: String(user.panchayatId),
    assignedWardIds: (user.assignedWardIds || []).map((id) => String(id)),
    preferredLang: user.preferredLang,
    role: {
      id: String(user.roleId._id),
      key: user.roleId.key,
      name: user.roleId.name,
      permissions: user.roleId.permissions || [],
      wardScoped: Boolean(user.roleId.wardScoped),
    },
  };

  return next();
}

/**
 * Enforces a required RBAC permission key (e.g. `grievances:assign`).
 */
export function authorize(requiredPermission) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication required.'));
    }
    if (!req.user.role.permissions.includes(requiredPermission)) {
      return next(
        new ApiError(403, 'FORBIDDEN', 'You do not have permission to perform this action.')
      );
    }
    return next();
  };
}

/**
 * Enforces ward-level isolation for `wardScoped` roles (e.g. `ward_representative`).
 * Non-scoped privileged roles pass through after RBAC `authorize()` check.
 */
export function scopeToWard(getWardId) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication required.'));
    }
    if (!req.user.role.wardScoped) {
      return next();
    }
    const targetWardId = String(getWardId(req) || '');
    if (!targetWardId || !req.user.assignedWardIds.includes(targetWardId)) {
      return next(
        new ApiError(403, 'CROSS_WARD_FORBIDDEN', 'Access denied outside your assigned ward(s).')
      );
    }
    return next();
  };
}
