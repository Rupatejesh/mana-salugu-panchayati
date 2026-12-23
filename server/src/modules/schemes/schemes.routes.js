import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  createSchemeSchema,
  eligibilitySchema,
  listSchemesQuerySchema,
  listServicesQuerySchema,
  objectIdParamSchema,
  slugParamSchema,
  updateSchemeSchema,
  verifySchemeSchema,
} from './schemes.validators.js';
import {
  createSchemeDraft,
  getPublicSchemeBySlug,
  getSchemeCategoriesSummary,
  listPublicSchemes,
  listPublicServices,
  matchAdvisorySchemes,
  publishScheme,
  updateSchemeDraft,
  verifyScheme,
} from './schemes.service.js';

const router = Router();

// --- Public Read-Only Schemes, Advisory Eligibility & Citizen Services ---
router.get('/categories', async (_req, res, next) => {
  try {
    const data = await getSchemeCategoriesSummary();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/services', validate({ query: listServicesQuerySchema }), async (req, res, next) => {
  try {
    const data = await listPublicServices(req.validated.query);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/eligibility', validate({ body: eligibilitySchema }), async (req, res, next) => {
  try {
    const data = await matchAdvisorySchemes(req.validated.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/', validate({ query: listSchemesQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await listPublicSchemes(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
  try {
    const data = await getPublicSchemeBySlug(req.validated.params.slug);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// --- RBAC Maker-Checker Editorial Endpoints ---
router.post(
  '/',
  authenticate,
  authorize('schemes:write'),
  validate({ body: createSchemeSchema }),
  async (req, res, next) => {
    try {
      const data = await createSchemeDraft(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  authenticate,
  authorize('schemes:write'),
  validate({ params: objectIdParamSchema, body: updateSchemeSchema }),
  async (req, res, next) => {
    try {
      const data = await updateSchemeDraft(req.validated.params.id, req.validated.body, {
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
  '/:id/verify',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema, body: verifySchemeSchema }),
  async (req, res, next) => {
    try {
      const data = await verifyScheme(req.validated.params.id, req.validated.body, {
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
  '/:id/publish',
  authenticate,
  authorize('verification:approve'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const data = await publishScheme(req.validated.params.id, { user: req.user, req });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
