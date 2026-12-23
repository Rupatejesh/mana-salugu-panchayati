import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { grievanceRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import {
  createMeetingSchema,
  createProposalSchema,
  createResolutionSchema,
  listMeetingsQuerySchema,
  listProposalsQuerySchema,
  listResolutionsQuerySchema,
  objectIdParamSchema,
  reviewProposalSchema,
  trackProposalBodySchema,
  updateMeetingSchema,
  updateResolutionSchema,
} from './governance.validators.js';
import {
  createMeeting,
  createResolution,
  getGovernanceDirectory,
  getGpdpPriorities,
  getPublicMeetingById,
  getSocialAuditGuide,
  listApprovedProposals,
  listManageMeetings,
  listMyProposals,
  listPublicMeetings,
  listPublicResolutions,
  publishMeeting,
  reviewProposal,
  submitProposal,
  trackProposalSecure,
  updateMeeting,
  updateResolution,
} from './governance.service.js';

const router = Router();

// --- Public Read-Only Governance & Gram Sabha Endpoints ---
router.get('/meetings', validate({ query: listMeetingsQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await listPublicMeetings(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

router.get('/meetings/:id', validate({ params: objectIdParamSchema }), async (req, res, next) => {
  try {
    const data = await getPublicMeetingById(req.validated.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/resolutions',
  validate({ query: listResolutionsQuerySchema }),
  async (req, res, next) => {
    try {
      const { items, meta } = await listPublicResolutions(req.validated.query);
      res.json({ success: true, data: items, meta });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/proposals', validate({ query: listProposalsQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await listApprovedProposals(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/proposals/track',
  grievanceRateLimiter,
  validate({ body: trackProposalBodySchema }),
  async (req, res, next) => {
    try {
      const data = await trackProposalSecure(req.validated.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/directory', (_req, res) => {
  res.json({ success: true, data: getGovernanceDirectory() });
});

router.get('/gpdp-priorities', (_req, res) => {
  res.json({ success: true, data: getGpdpPriorities() });
});

router.get('/social-audit', (_req, res) => {
  res.json({ success: true, data: getSocialAuditGuide() });
});

// --- Informal Citizen Participation (NEVER binding Gram Sabha decisions) ---
router.post(
  '/proposals',
  grievanceRateLimiter,
  validate({ body: createProposalSchema }),
  async (req, res, next) => {
    try {
      const data = await submitProposal(req.validated.body, { user: req.user || null, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/proposals/mine', authenticate, async (req, res, next) => {
  try {
    const data = await listMyProposals(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// --- RBAC Administrative Governance Endpoints ---
router.get(
  '/manage/meetings',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ query: listMeetingsQuerySchema }),
  async (req, res, next) => {
    try {
      const { items, meta } = await listManageMeetings(req.validated.query);
      res.json({ success: true, data: items, meta });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/meetings',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ body: createMeetingSchema }),
  async (req, res, next) => {
    try {
      const data = await createMeeting(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/meetings/:id',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ params: objectIdParamSchema, body: updateMeetingSchema }),
  async (req, res, next) => {
    try {
      const data = await updateMeeting(req.validated.params.id, req.validated.body, {
        user: req.user,
        req,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/meetings/:id/publish',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const data = await publishMeeting(req.validated.params.id, { user: req.user, req });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/resolutions',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ body: createResolutionSchema }),
  async (req, res, next) => {
    try {
      const data = await createResolution(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/resolutions/:id',
  authenticate,
  authorize('gramsabha:manage'),
  validate({ params: objectIdParamSchema, body: updateResolutionSchema }),
  async (req, res, next) => {
    try {
      const data = await updateResolution(req.validated.params.id, req.validated.body, {
        user: req.user,
        req,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/proposals/:id/review',
  authenticate,
  authorize('community:moderate'),
  validate({ params: objectIdParamSchema, body: reviewProposalSchema }),
  async (req, res, next) => {
    try {
      const data = await reviewProposal(req.validated.params.id, req.validated.body, {
        user: req.user,
        req,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
