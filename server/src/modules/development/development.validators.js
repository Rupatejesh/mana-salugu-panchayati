import { z } from 'zod';
import { PROJECT_CATEGORIES, TX_TYPES } from '../../models/index.js';

const PROJECT_STATUSES = [
  'planned',
  'sanctioned',
  'in_progress',
  'on_hold',
  'completed',
  'cancelled',
];

const integerPaiseNullable = z
  .number()
  .int('Amount must be exact integer paise.')
  .min(0, 'Amount cannot be negative.')
  .refine((v) => Number.isSafeInteger(v), 'Amount exceeds safe integer bounds.')
  .nullable();

const localizedText = z.object({
  en: z.string().trim().min(2).max(2000),
  te: z.string().trim().max(2500).optional().default(''),
});

const optionalLocalizedText = z.object({
  en: z.string().trim().max(3000).optional().default(''),
  te: z.string().trim().max(4000).optional().default(''),
});

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier.'),
});

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
});

export const listProjectsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  financialYear: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  fundingSourceName: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const dashboardQuerySchema = z.object({
  financialYear: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  fundingSourceName: z.string().trim().max(120).optional(),
});

export const createProjectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/),
    projectRef: z.string().trim().max(80).optional().default(''),
    scope: z.enum(['gp', 'ward']).optional().default('ward'),
    wardId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .nullable()
      .optional(),
    title: localizedText,
    description: optionalLocalizedText.optional(),
    category: z.enum(PROJECT_CATEGORIES),
    financialYear: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/, 'Use April–March FY e.g. 2026-27'),
    fundingSourceName: z.string().trim().max(160).optional().default(''),
    implementingDept: z.string().trim().max(160).optional().default(''),
    adminSanctionRef: z.string().trim().max(120).optional().default(''),
    techSanctionRef: z.string().trim().max(120).optional().default(''),
    proposedPaise: integerPaiseNullable.optional().default(null),
    sanctionedPaise: integerPaiseNullable.optional().default(null),
    allocatedPaise: integerPaiseNullable.optional().default(null),
    releasedPaise: integerPaiseNullable.optional().default(null),
    committedPaise: integerPaiseNullable.optional().default(null),
    expenditurePaise: integerPaiseNullable.optional().default(null),
    refundPaise: integerPaiseNullable.optional().default(null),
    reconciledBalancePaise: integerPaiseNullable.optional().default(null),
    progressPercent: z.number().min(0).max(100).nullable().optional().default(null),
    status: z.enum(PROJECT_STATUSES).optional().default('planned'),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

// Partial PATCH without .default(...) so omitted fields never wipe existing paise amounts.
export const updateProjectSchema = z
  .object({
    title: localizedText.optional(),
    description: optionalLocalizedText.optional(),
    category: z.enum(PROJECT_CATEGORIES).optional(),
    fundingSourceName: z.string().trim().max(160).optional(),
    implementingDept: z.string().trim().max(160).optional(),
    adminSanctionRef: z.string().trim().max(120).optional(),
    techSanctionRef: z.string().trim().max(120).optional(),
    proposedPaise: integerPaiseNullable.optional(),
    sanctionedPaise: integerPaiseNullable.optional(),
    allocatedPaise: integerPaiseNullable.optional(),
    releasedPaise: integerPaiseNullable.optional(),
    committedPaise: integerPaiseNullable.optional(),
    expenditurePaise: integerPaiseNullable.optional(),
    refundPaise: integerPaiseNullable.optional(),
    reconciledBalancePaise: integerPaiseNullable.optional(),
    progressPercent: z.number().min(0).max(100).nullable().optional(),
    status: z.enum(PROJECT_STATUSES).optional(),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

export const verifyProjectSchema = z
  .object({
    reviewNotes: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default('Verified against official sanction/voucher.'),
  })
  .strict();

export const createTransactionSchema = z
  .object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    idempotencyKey: z.string().trim().min(6).max(120),
    financialYear: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/),
    txType: z.enum(TX_TYPES),
    amountPaise: z
      .number()
      .int('amountPaise must be an exact integer.')
      .min(0)
      .refine((v) => Number.isSafeInteger(v), 'Exceeds safe integer bounds.'),
    voucherRef: z.string().trim().max(120).optional().default(''),
    transactionDate: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    description: z.string().trim().max(400).optional().default(''),
  })
  .strict();

export const reverseTransactionSchema = z
  .object({
    idempotencyKey: z.string().trim().min(6).max(120),
    reason: z.string().trim().min(5).max(400),
  })
  .strict();
