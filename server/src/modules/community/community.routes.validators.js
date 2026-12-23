import { z } from 'zod';
import { INSTITUTION_TYPES, RESOURCE_DOMAINS } from '../../models/index.js';

const localizedText = z.object({
  en: z.string().trim().min(2).max(3000),
  te: z.string().trim().max(4000).optional().default(''),
});

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/),
});

export const listResourcesQuerySchema = z.object({
  domain: z.enum(RESOURCE_DOMAINS).optional(),
  subCategory: z.string().trim().max(60).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const listInstitutionsQuerySchema = z.object({
  institutionType: z.enum(INSTITUTION_TYPES).optional(),
  q: z.string().trim().max(100).optional(),
});

export const createResourceSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/),
    domain: z.enum(RESOURCE_DOMAINS),
    subCategory: z.string().trim().max(60).optional().default('general'),
    resourceType: z
      .enum(['awareness_guide', 'roadmap', 'official_portal', 'helpline_info', 'checklist'])
      .optional()
      .default('awareness_guide'),
    title: localizedText,
    summary: localizedText,
    officialUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'URL must use https://')
      .optional()
      .or(z.literal('')),
    helpline: z.string().trim().max(30).optional().default(''),
  })
  .strict();

export const verifyResourceSchema = z
  .object({
    reviewNotes: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default('Verified by independent domain reviewer.'),
  })
  .strict();
