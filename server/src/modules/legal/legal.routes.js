import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  assistanceQuerySchema,
  createArticleSchema,
  createSourceSchema,
  listArticlesQuerySchema,
  manageListQuerySchema,
  objectIdParamSchema,
  slugParamSchema,
  updateArticleSchema,
  verifyArticleSchema,
} from './legal.validators.js';
import {
  createLegalDraft,
  createLegalSource,
  getCitizenAssistance,
  getConstitutionIndex,
  getPublicArticleBySlug,
  listLegalSources,
  listManageArticles,
  listPublicArticles,
  publishLegalArticle,
  submitArticleForReview,
  updateLegalDraft,
  verifyLegalArticle,
} from './legal.service.js';

const router = Router();

// --- Public Read-Only Educational Endpoints ---
router.get('/articles', validate({ query: listArticlesQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await listPublicArticles(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

router.get('/articles/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
  try {
    const article = await getPublicArticleBySlug(req.validated.params.slug);
    res.json({ success: true, data: article });
  } catch (err) {
    next(err);
  }
});

router.get('/sources', async (_req, res, next) => {
  try {
    const sources = await listLegalSources();
    res.json({ success: true, data: sources });
  } catch (err) {
    next(err);
  }
});

router.get('/constitution', async (_req, res, next) => {
  try {
    const index = await getConstitutionIndex();
    res.json({ success: true, data: index });
  } catch (err) {
    next(err);
  }
});

router.get('/assistance', validate({ query: assistanceQuerySchema }), (req, res) => {
  const data = getCitizenAssistance(req.validated.query.issue);
  res.json({ success: true, data });
});

// --- Authorized Editorial & Maker-Checker Endpoints ---
router.get(
  '/manage/articles',
  authenticate,
  authorize('legal:draft'),
  validate({ query: manageListQuerySchema }),
  async (req, res, next) => {
    try {
      const { items, meta } = await listManageArticles(req.validated.query);
      res.json({ success: true, data: items, meta });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles',
  authenticate,
  authorize('legal:draft'),
  validate({ body: createArticleSchema }),
  async (req, res, next) => {
    try {
      const article = await createLegalDraft(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data: article });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/articles/:id',
  authenticate,
  authorize('legal:draft'),
  validate({ params: objectIdParamSchema, body: updateArticleSchema }),
  async (req, res, next) => {
    try {
      const article = await updateLegalDraft(req.validated.params.id, req.validated.body, {
        user: req.user,
        req,
      });
      res.json({ success: true, data: article });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/submit-review',
  authenticate,
  authorize('legal:draft'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const article = await submitArticleForReview(req.validated.params.id, {
        user: req.user,
        req,
      });
      res.json({ success: true, data: article });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/verify',
  authenticate,
  authorize('legal:verify'),
  validate({ params: objectIdParamSchema, body: verifyArticleSchema }),
  async (req, res, next) => {
    try {
      const article = await verifyLegalArticle(req.validated.params.id, req.validated.body, {
        user: req.user,
        req,
      });
      res.json({ success: true, data: article });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/articles/:id/publish',
  authenticate,
  authorize('legal:verify'),
  validate({ params: objectIdParamSchema }),
  async (req, res, next) => {
    try {
      const article = await publishLegalArticle(req.validated.params.id, {
        user: req.user,
        req,
      });
      res.json({ success: true, data: article });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/sources',
  authenticate,
  authorize('legal:verify'),
  validate({ body: createSourceSchema }),
  async (req, res, next) => {
    try {
      const source = await createLegalSource(req.validated.body, { user: req.user, req });
      res.status(201).json({ success: true, data: source });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
