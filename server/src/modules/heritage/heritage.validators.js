import { z } from 'zod';
import {
  CULTURAL_CONSENT_STATUSES,
  HERITAGE_RECORD_TYPES,
  HERITAGE_SCOPE_LEVELS,
} from '../../models/HeritageArticle.model.js';

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/),
});

export const listHeritageQuerySchema = z.object({
  recordType: z.enum(HERITAGE_RECORD_TYPES).optional(),
  category: z.string().trim().max(60).optional(),
  scopeLevel: z.enum(HERITAGE_SCOPE_LEVELS).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const createHeritageSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  recordType: z.enum(HERITAGE_RECORD_TYPES),
  category: z.string().trim().min(2).max(60),
  scopeLevel: z.enum(HERITAGE_SCOPE_LEVELS).default('asr_regional'),
  title: z.object({
    en: z.string().trim().min(3).max(200),
    te: z.string().trim().max(300).default(''),
  }),
  summary: z.object({
    en: z.string().trim().min(5).max(800),
    te: z.string().trim().max(1200).default(''),
  }),
  body: z
    .object({
      en: z.string().trim().max(8000).default(''),
      te: z.string().trim().max(12000).default(''),
    })
    .optional(),
  etiquetteNotes: z
    .object({
      en: z.string().trim().max(1500).default(''),
      te: z.string().trim().max(2500).default(''),
    })
    .optional(),
  timelinePeriod: z.string().trim().max(100).optional(),
  contributorAttribution: z.string().trim().max(200).optional(),
  culturalConsentStatus: z.enum(CULTURAL_CONSENT_STATUSES).default('pending'),
  consentRecordRef: z.string().trim().max(120).optional(),
  isRestricted: z.boolean().default(false),
  involvesMinor: z.boolean().default(false),
  guardianConsentRef: z.string().trim().max(120).optional(),
  sourceReferences: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(200),
        url: z
          .string()
          .url()
          .refine((u) => u.startsWith('https://'), 'HTTPS required'),
        publisher: z.string().trim().max(200).default(''),
      })
    )
    .default([]),
});

export const verifyHeritageSchema = z.object({
  reviewNotes: z.string().trim().min(5).max(1000),
});

export const withdrawSchema = z.object({
  reason: z.string().trim().min(5).max(500),
});

export const createEventSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.object({
    en: z.string().trim().min(3).max(200),
    te: z.string().trim().max(300).default(''),
  }),
  description: z.object({
    en: z.string().trim().min(5).max(1500),
    te: z.string().trim().max(2500).default(''),
  }),
  scopeLevel: z.enum(HERITAGE_SCOPE_LEVELS).default('asr_regional'),
  eventDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  organizer: z.string().trim().min(2).max(200),
  locationText: z.object({
    en: z.string().trim().min(2).max(250),
    te: z.string().trim().max(400).default(''),
  }),
  sourceUrl: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'HTTPS required')
    .optional(),
  isRestricted: z.boolean().default(false),
  culturalConsentStatus: z.enum(CULTURAL_CONSENT_STATUSES).default('pending'),
});
