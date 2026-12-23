import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  createProjectSchema,
  createTransactionSchema,
  dashboardQuerySchema,
  listProjectsQuerySchema,
  objectIdParamSchema,
  reverseTransactionSchema,
  slugParamSchema,
  updateProjectSchema,
  verifyProjectSchema,
} from './development.validators.js';
import {
  createProjectDraft,
  getFinancialDashboard,
  getFundingInfo,
  getProjectCategoriesSummary,
  getPublicProjectBySlug,
  listPublicProjects,
  publishProject,
  recordTransaction,
  reverseTransaction,
  updateProjectDraft,
  verifyProject,
} from './development.service.js';

const router = Router();

// --- Public Read-Only Development & Transparency Endpoints (Static routes BEFORE /:slug!) ---
router.get('/categories', async (_req, res, next) => {
  try {
    const data = await getProjectCategoriesSummary();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/funding-info', (_req, res) => {
  res.json({ success: true, data: getFundingInfo() });
});

router.get('/dashboard', validate({ query: dashboardQuerySchema }), async (req, res, next) => {
  try {
    const data = await getFinancialDashboard(req.validated.query);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/projects', validate({ query: listProjectsQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await listPublicProjects(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
  try {
    const data = await getPublicProjectBySlug(req.validated.params.slug);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// --- RBAC Maker-Checker Project & Append-Only Financial Ledger Endpoints ---
router.post(
  '/projects',
  authenticate,
  authorize('projects:write'),
  validate({ body: createProjectSchema }),
  async (req, res, next) => {
    try {
      const data = await createProjectDraft(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/projects/:id',
  authenticate,
  authorize('projects:write'),
  validate({ params: objectIdParamSchema, body: updateProjectSchema }),
  async (req, res, next) => {
    try {
      const data = await updateProjectDraft(req.validated.params.id, req.validated.body, {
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
  '/projects/:id/verify',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema, body: verifyProjectSchema }),
  async (req, res, next) => {
    try {
      const data = await verifyProject(req.validated.params.id, req.validated.body, {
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
  '/projects/:id/publish',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const data = await publishProject(req.validated.params.id, { user: req.user, req });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/transactions',
  authenticate,
  authorize('finance:write'),
  validate({ body: createTransactionSchema }),
  async (req, res, next) => {
    try {
      const data = await recordTransaction(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/transactions/:id/reverse',
  authenticate,
  authorize('finance:write'),
  validate({ params: objectIdParamSchema, body: reverseTransactionSchema }),
  async (req, res, next) => {
    try {
      const data = await reverseTransaction(req.validated.params.id, req.validated.body, {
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
