import { Router } from 'express';
import { authenticate, authorize, scopeToWard } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  createWard,
  getPublicWardByNumber,
  getWardDashboardSummary,
  listPublicWards,
  updateWard,
} from './wards.service.js';
import {
  createWardSchema,
  listWardsQuerySchema,
  updateWardSchema,
  wardIdParamsSchema,
  wardNumberParamsSchema,
} from './wards.validators.js';

const router = Router();

/**
 * Allows either an admin holding `adminPerm` OR a ward-scoped role holding `wardPerm`.
 */
function authorizeAny(...allowedPermissions) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication required.'));
    }
    const granted = req.user.role.permissions || [];
    if (allowedPermissions.some((perm) => granted.includes(perm))) {
      return next();
    }
    return next(
      new ApiError(403, 'FORBIDDEN', 'You do not have permission to perform this action.')
    );
  };
}

// Public read-only Ward Directory & Ward Detail (zero household PII)
router.get('/', validate({ query: listWardsQuerySchema }), async (req, res) => {
  const result = await listPublicWards(req.validated.query);
  return sendSuccess(res, result.items, 200, result.meta);
});

router.get('/:wardNumber', validate({ params: wardNumberParamsSchema }), async (req, res) => {
  const ward = await getPublicWardByNumber(req.validated.params.wardNumber);
  return sendSuccess(res, ward);
});

// Protected Ward Management
router.post(
  '/',
  authenticate,
  authorize('wards:manage'),
  validate({ body: createWardSchema }),
  async (req, res) => {
    const ward = await createWard(req.validated.body, req);
    return sendSuccess(res, ward, 201);
  }
);

router.patch(
  '/:id',
  authenticate,
  authorizeAny('wards:manage', 'wards:write_own'),
  validate({ params: wardIdParamsSchema, body: updateWardSchema }),
  scopeToWard((req) => req.validated.params.id),
  async (req, res) => {
    const ward = await updateWard(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, ward);
  }
);

router.get(
  '/:id/dashboard',
  authenticate,
  authorizeAny('wards:manage', 'grievances:read_ward'),
  validate({ params: wardIdParamsSchema }),
  scopeToWard((req) => req.validated.params.id),
  async (req, res) => {
    const summary = await getWardDashboardSummary(req.validated.params.id);
    return sendSuccess(res, summary);
  }
);

export default router;
