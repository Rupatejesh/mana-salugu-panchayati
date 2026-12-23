import { Role, User, Ward } from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeAdminUser(userDoc) {
  const roleDoc = userDoc.roleId;
  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName,
    email: userDoc.email,
    phone: userDoc.phone || '',
    preferredLang: userDoc.preferredLang,
    status: userDoc.status,
    assignedWardIds: (userDoc.assignedWardIds || []).map((id) => String(id)),
    role: roleDoc
      ? {
          key: roleDoc.key,
          name: roleDoc.name,
          wardScoped: Boolean(roleDoc.wardScoped),
        }
      : null,
    lastLoginAt: userDoc.lastLoginAt || null,
    createdAt: userDoc.createdAt,
  };
}

async function countOtherActiveSuperAdmins(excludeUserId) {
  const superAdminRole = await Role.findOne({ key: 'super_admin' }).select('_id').lean();
  if (!superAdminRole) return 0;
  return User.countDocuments({
    _id: { $ne: excludeUserId },
    roleId: superAdminRole._id,
    status: 'active',
  });
}

export async function listRoles() {
  const roles = await Role.find({})
    .select('key name description permissions wardScoped activeInMvp -_id')
    .sort({ key: 1 })
    .lean();
  return roles;
}

export async function listUsers(query) {
  const { page, limit, skip } = parsePagination(query, ['createdAt'], '-createdAt');
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.roleKey) {
    const role = await Role.findOne({ key: query.roleKey }).select('_id').lean();
    if (!role) {
      return { items: [], meta: buildPaginationMeta(page, limit, 0) };
    }
    filter.roleId = role._id;
  }

  if (query.q) {
    const re = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ fullName: re }, { email: re }];
  }

  const [rows, total] = await Promise.all([
    User.find(filter)
      .populate('roleId', 'key name wardScoped')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    items: rows.map(serializeAdminUser),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getUserById(userId) {
  const doc = await User.findById(userId).populate('roleId', 'key name wardScoped').lean();
  if (!doc) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }
  return serializeAdminUser(doc);
}

export async function updateUserStatus(targetUserId, { status, reason = '' }, req) {
  const target = await User.findById(targetUserId).populate('roleId', 'key name wardScoped');
  if (!target || target.status === 'deleted') {
    throw new ApiError(404, 'USER_NOT_FOUND', 'Active or suspended user account not found.');
  }

  if (status === 'suspended' && String(target._id) === req.user.id) {
    throw new ApiError(400, 'SELF_SUSPEND_BLOCKED', 'You cannot suspend your own account.');
  }

  if (
    status === 'suspended' &&
    target.roleId?.key === 'super_admin' &&
    target.status === 'active'
  ) {
    const others = await countOtherActiveSuperAdmins(target._id);
    if (others === 0) {
      throw new ApiError(
        409,
        'LAST_SUPER_ADMIN',
        'Cannot suspend the last active Super Admin account.'
      );
    }
  }

  const previousStatus = target.status;
  const update = { status };
  // Immediately invalidate refresh session when suspending an account.
  if (status === 'suspended') {
    update.refreshTokenHash = null;
  }

  const updated = await User.findByIdAndUpdate(
    target._id,
    { $set: update },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('roleId', 'key name wardScoped')
    .lean();

  await recordAuditLog({
    req,
    action: 'admin.user_status_changed',
    resourceType: 'user',
    resourceId: target._id,
    beforeDiff: { status: previousStatus },
    afterDiff: { status, reason },
  });

  return serializeAdminUser(updated);
}

export async function updateUserRole(targetUserId, { roleKey, assignedWardIds, reason = '' }, req) {
  const [target, nextRole] = await Promise.all([
    User.findById(targetUserId).populate('roleId', 'key name wardScoped'),
    Role.findOne({ key: roleKey }).lean(),
  ]);

  if (!target || target.status === 'deleted') {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }
  if (!nextRole) {
    throw new ApiError(400, 'INVALID_ROLE', `Role "${roleKey}" does not exist.`);
  }

  // Prevent removing or demoting the last active Super Admin.
  if (
    target.roleId?.key === 'super_admin' &&
    nextRole.key !== 'super_admin' &&
    target.status === 'active'
  ) {
    const others = await countOtherActiveSuperAdmins(target._id);
    if (others === 0) {
      throw new ApiError(
        409,
        'LAST_SUPER_ADMIN',
        'Cannot demote the last active Super Admin account.'
      );
    }
  }

  let validatedWardIds = target.assignedWardIds || [];
  if (Array.isArray(assignedWardIds)) {
    const uniqueIds = [...new Set(assignedWardIds)];
    if (uniqueIds.length > 0) {
      const existingCount = await Ward.countDocuments({ _id: { $in: uniqueIds } });
      if (existingCount !== uniqueIds.length) {
        throw new ApiError(400, 'INVALID_WARD_ID', 'One or more assigned ward IDs do not exist.');
      }
    }
    validatedWardIds = uniqueIds;
  } else if (!nextRole.wardScoped) {
    validatedWardIds = [];
  }

  const prevRoleKey = target.roleId?.key || null;

  // Revoke refresh session so new permissions apply immediately on re-authentication.
  const updated = await User.findByIdAndUpdate(
    target._id,
    {
      $set: {
        roleId: nextRole._id,
        assignedWardIds: validatedWardIds,
        refreshTokenHash: null,
      },
    },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('roleId', 'key name wardScoped')
    .lean();

  await recordAuditLog({
    req,
    action: 'admin.user_role_changed',
    resourceType: 'user',
    resourceId: target._id,
    beforeDiff: { roleKey: prevRoleKey },
    afterDiff: {
      roleKey: nextRole.key,
      assignedWardIds: validatedWardIds.map(String),
      reason,
    },
  });

  return serializeAdminUser(updated);
}
