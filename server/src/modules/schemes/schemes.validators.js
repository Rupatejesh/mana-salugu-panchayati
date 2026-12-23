import { z } from 'zod';
import { SCHEME_CATEGORIES, SERVICE_CATEGORIES } from '../../models/index.js';

const OPERATIONAL_STATUSES = ['active', 'closed', 'expired', 'inactive', 'unverified', 'unknown'];
const EDITORIAL_STATUSES = ['draft', 'in_review', 'verified', 'published', 'archived'];
const ELIGIBILITY_TAGS = [
  'st',
  'student',
  'farmer',
  'woman',
  'youth',
  'senior',
  'disability',
  'forest_dweller',
  'artisan',
  'household',
  'child',
];

const localizedText = z.object({
  en: z.string().trim().min(2).max(4000),
  te: z.string().trim().max(5000).optional().default(''),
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

export const listSchemesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(SCHEME_CATEGORIES).optional(),
  status: z.enum(OPERATIONAL_STATUSES).optional(),
  verificationStatus: z
    .enum(['verified', 'pending_verification', 'outdated', 'development_sample', 'archived'])
    .optional(),
  tag: z.enum(ELIGIBILITY_TAGS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const listServicesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(SERVICE_CATEGORIES).optional(),
});

// Minimal, zero-PII advisory eligibility filter — NEVER stores Aadhaar/income/bank data!
export const eligibilitySchema = z
  .object({
    tags: z.array(z.enum(ELIGIBILITY_TAGS)).min(1).max(11),
  })
  .strict();

export const createSchemeSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/),
    title: localizedText,
    category: z.enum(SCHEME_CATEGORIES),
    department: z.string().trim().min(2).max(200),
    objective: localizedText,
    targetBeneficiaries: optionalLocalizedText.optional(),
    geographicApplicability: optionalLocalizedText.optional(),
    eligibility: localizedText,
    eligibilityTags: z.array(z.enum(ELIGIBILITY_TAGS)).max(11).optional().default([]),
    benefits: localizedText,
    requiredDocs: z.array(localizedText).max(20).optional().default([]),
    applicationProcess: localizedText,
    officialUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'Official URL must use https://')
      .optional()
      .or(z.literal('')),
    helpline: z.string().trim().max(40).optional().default(''),
    status: z.enum(OPERATIONAL_STATUSES).optional().default('unknown'),
    keywords: z.array(z.string().trim().max(40)).max(20).optional().default([]),
    sourceReferences: z
      .array(
        z.object({
          title: z.string().trim().min(2).max(200),
          url: z
            .string()
            .trim()
            .url()
            .refine((u) => u.startsWith('https://')),
          publisher: z.string().trim().max(200).optional().default(''),
        })
      )
      .max(10)
      .optional()
      .default([]),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

// Partial PATCH schema WITHOUT .default(...) so omitted fields never wipe existing arrays.
export const updateSchemeSchema = z
  .object({
    title: localizedText.optional(),
    category: z.enum(SCHEME_CATEGORIES).optional(),
    department: z.string().trim().min(2).max(200).optional(),
    objective: localizedText.optional(),
    eligibility: localizedText.optional(),
    eligibilityTags: z.array(z.enum(ELIGIBILITY_TAGS)).max(11).optional(),
    benefits: localizedText.optional(),
    requiredDocs: z.array(localizedText).max(20).optional(),
    applicationProcess: localizedText.optional(),
    officialUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'))
      .optional(),
    status: z.enum(OPERATIONAL_STATUSES).optional(),
    editorialStatus: z.enum(EDITORIAL_STATUSES).optional(),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

export const verifySchemeSchema = z
  .object({
    reviewNotes: z.string().trim().max(500).optional().default('Verified against official portal.'),
  })
  .strict();
