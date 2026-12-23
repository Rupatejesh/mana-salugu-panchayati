import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { SUGGESTED_QUERIES } from './bilingualAliases.js';
import { runGlobalSearch, SEARCH_CATEGORIES } from './search.service.js';

const router = Router();

const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many search requests. Please try again later.' },
  },
});

const searchQuerySchema = z.object({
  q: z.string().trim().min(2).max(120),
  category: z.enum(SEARCH_CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(15),
});

router.get('/suggestions', (_req, res) => {
  res.json({ success: true, data: SUGGESTED_QUERIES });
});

router.get('/', searchLimiter, validate({ query: searchQuerySchema }), async (req, res, next) => {
  try {
    const { items, meta } = await runGlobalSearch(req.validated.query);
    res.json({ success: true, data: items, meta });
  } catch (err) {
    next(err);
  }
});

export default router;
