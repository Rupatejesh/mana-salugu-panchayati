import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  getUserById,
  listRoles,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from './users.service.js';
import {
  listUsersQuerySchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
  userIdParamsSchema,
} from './users.validators.js';

const router = Router();

// All routes in this module require authentication.
router.use(authenticate);

// Defined before '/:id' so Express 5 does not capture 'roles' as an :id parameter.
router.get('/roles', authorize('users:read'), async (_req, res) => {
  const roles = await listRoles();
  return sendSuccess(res, roles);
});

router.get(
  '/',
  authorize('users:read'),
  validate({ query: listUsersQuerySchema }),
  async (req, res) => {
    const result = await listUsers(req.validated.query);
    return sendSuccess(res, result.items, 200, result.meta);
  }
);

router.get(
  '/:id',
  authorize('users:read'),
  validate({ params: userIdParamsSchema }),
  async (req, res) => {
    const user = await getUserById(req.validated.params.id);
    return sendSuccess(res, { user });
  }
);

router.patch(
  '/:id/status',
  authorize('users:manage'),
  validate({ params: userIdParamsSchema, body: updateUserStatusSchema }),
  async (req, res) => {
    const user = await updateUserStatus(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, { user });
  }
);

// Super Admin ONLY (`roles:manage`) — prevents privilege escalation by lower admins.
router.patch(
  '/:id/role',
  authorize('roles:manage'),
  validate({ params: userIdParamsSchema, body: updateUserRoleSchema }),
  async (req, res) => {
    const user = await updateUserRole(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, { user });
  }
);

export default router;
