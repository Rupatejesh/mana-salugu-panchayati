import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { grievanceRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  addGrievanceNote,
  assignGrievance,
  getGrievanceAnalytics,
  getGrievanceById,
  listMyGrievances,
  listStaffGrievances,
  reopenGrievance,
  submitGrievance,
  submitGrievanceFeedback,
  trackGrievancePublic,
  updateGrievanceStatus,
} from './grievances.service.js';
import {
  addNoteSchema,
  assignGrievanceSchema,
  authSubmitSchema,
  feedbackSchema,
  grievanceIdParamsSchema,
  guestSubmitSchema,
  listGrievancesQuerySchema,
  reopenSchema,
  trackGrievanceSchema,
  updateStatusSchema,
} from './grievances.validators.js';

const router = Router();

function authorizeAny(...allowed) {
  return (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, 'AUTH_REQUIRED', 'Authentication required.'));
    const perms = req.user.role.permissions || [];
    if (allowed.some((p) => perms.includes(p))) return next();
    return next(new ApiError(403, 'FORBIDDEN', 'You do not have permission for this action.'));
  };
}

// Public guest endpoints (strictly rate limited; zero PII exposed)
router.post(
  '/guest',
  grievanceRateLimiter,
  validate({ body: guestSubmitSchema }),
  async (req, res) => {
    const result = await submitGrievance(req.validated.body, { user: null, req });
    return sendSuccess(res, result, 201);
  }
);

router.post(
  '/track',
  grievanceRateLimiter,
  validate({ body: trackGrievanceSchema }),
  async (req, res) => {
    const grievance = await trackGrievancePublic(req.validated.body);
    return sendSuccess(res, grievance);
  }
);

// Guest feedback allowed when accompanied by valid lookupToken
router.post(
  '/:id/feedback',
  grievanceRateLimiter,
  validate({ params: grievanceIdParamsSchema, body: feedbackSchema }),
  async (req, res, next) => {
    if (req.headers.authorization?.startsWith('Bearer ')) {
      return authenticate(req, res, async (err) => {
        if (err) return next(err);
        const result = await submitGrievanceFeedback(req.validated.params.id, req.validated.body, {
          user: req.user,
          req,
        });
        return sendSuccess(res, result);
      });
    }
    const result = await submitGrievanceFeedback(req.validated.params.id, req.validated.body, {
      user: null,
      req,
    });
    return sendSuccess(res, result);
  }
);

// Authenticated endpoints
router.post('/', authenticate, validate({ body: authSubmitSchema }), async (req, res) => {
  const result = await submitGrievance(req.validated.body, { user: req.user, req });
  return sendSuccess(res, result, 201);
});

router.get(
  '/mine',
  authenticate,
  validate({ query: listGrievancesQuerySchema }),
  async (req, res) => {
    const result = await listMyGrievances(req.user, req.validated.query);
    return sendSuccess(res, result.items, 200, result.meta);
  }
);

router.get(
  '/analytics',
  authenticate,
  authorizeAny('analytics:read', 'grievances:read_all', 'grievances:read_ward'),
  async (req, res) => {
    const data = await getGrievanceAnalytics(req.user);
    return sendSuccess(res, data);
  }
);

router.get(
  '/',
  authenticate,
  authorizeAny('grievances:read_all', 'grievances:read_ward'),
  validate({ query: listGrievancesQuerySchema }),
  async (req, res) => {
    const result = await listStaffGrievances(req.user, req.validated.query);
    return sendSuccess(res, result.items, 200, result.meta);
  }
);

router.get(
  '/:id',
  authenticate,
  validate({ params: grievanceIdParamsSchema }),
  async (req, res) => {
    const data = await getGrievanceById(req.validated.params.id, req.user);
    return sendSuccess(res, data);
  }
);

router.patch(
  '/:id/assign',
  authenticate,
  authorize('grievances:assign'),
  validate({ params: grievanceIdParamsSchema, body: assignGrievanceSchema }),
  async (req, res) => {
    const data = await assignGrievance(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, data);
  }
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('grievances:update_status'),
  validate({ params: grievanceIdParamsSchema, body: updateStatusSchema }),
  async (req, res) => {
    const data = await updateGrievanceStatus(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, data);
  }
);

router.post(
  '/:id/notes',
  authenticate,
  authorize('grievances:notes_internal'),
  validate({ params: grievanceIdParamsSchema, body: addNoteSchema }),
  async (req, res) => {
    const data = await addGrievanceNote(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, data, 201);
  }
);

router.post(
  '/:id/reopen',
  authenticate,
  validate({ params: grievanceIdParamsSchema, body: reopenSchema }),
  async (req, res) => {
    const data = await reopenGrievance(req.validated.params.id, req.validated.body, req);
    return sendSuccess(res, data);
  }
);

export default router;
