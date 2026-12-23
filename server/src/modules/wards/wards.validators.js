import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const localizedSchema = z.object({
  en: z.string().trim().min(1).max(160),
  te: z.string().trim().max(200).optional().default(''),
});

export const wardNumberParamsSchema = z.object({
  wardNumber: z.coerce.number().int().min(1, 'Ward number must be >= 1').max(999),
});

export const wardIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid ward ID format'),
});

export const listWardsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  q: z.string().trim().max(100).optional(),
  verificationStatus: z
    .enum(['verified', 'pending_verification', 'outdated', 'development_sample'])
    .optional(),
  includeSamples: z.enum(['true', 'false']).optional(),
});

export const createWardSchema = z
  .object({
    wardNumber: z.coerce.number().int().min(1).max(999),
    name: localizedSchema,
    habitations: z.array(z.string().trim().min(1).max(120)).max(40).optional().default([]),
    aggregateStats: z
      .object({
        households: z.coerce.number().int().min(0).nullable().optional(),
        population: z.coerce.number().int().min(0).nullable().optional(),
        note: z.string().trim().max(300).optional(),
      })
      .optional(),
    infrastructureSummary: z
      .object({
        schools: z.coerce.number().int().min(0).nullable().optional(),
        anganwadis: z.coerce.number().int().min(0).nullable().optional(),
        waterPoints: z.coerce.number().int().min(0).nullable().optional(),
        streetlights: z.coerce.number().int().min(0).nullable().optional(),
        roadConditionNote: z.string().trim().max(500).optional(),
      })
      .optional(),
    priorities: z.array(localizedSchema).max(20).optional().default([]),
    verificationStatus: z
      .enum(['verified', 'pending_verification', 'development_sample'])
      .optional()
      .default('pending_verification'),
    sourceTitle: z.string().trim().max(200).optional(),
    sourceUrl: z.string().trim().max(300).optional(),
  })
  .strict();

export const updateWardSchema = z
  .object({
    name: localizedSchema.optional(),
    habitations: z.array(z.string().trim().min(1).max(120)).max(40).optional(),
    aggregateStats: z
      .object({
        households: z.coerce.number().int().min(0).nullable().optional(),
        population: z.coerce.number().int().min(0).nullable().optional(),
        note: z.string().trim().max(300).optional(),
      })
      .optional(),
    infrastructureSummary: z
      .object({
        schools: z.coerce.number().int().min(0).nullable().optional(),
        anganwadis: z.coerce.number().int().min(0).nullable().optional(),
        waterPoints: z.coerce.number().int().min(0).nullable().optional(),
        streetlights: z.coerce.number().int().min(0).nullable().optional(),
        roadConditionNote: z.string().trim().max(500).optional(),
      })
      .optional(),
    priorities: z.array(localizedSchema).max(20).optional(),
    verificationStatus: z
      .enum(['verified', 'pending_verification', 'outdated', 'development_sample'])
      .optional(),
    sourceTitle: z.string().trim().max(200).optional(),
    sourceUrl: z.string().trim().max(300).optional(),
  })
  .strict();
