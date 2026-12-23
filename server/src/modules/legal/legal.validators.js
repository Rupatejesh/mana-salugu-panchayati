import { z } from 'zod';

const LEGAL_CATEGORIES = [
  'constitutional_safeguards',
  'land_protection',
  'forest_rights',
  'gram_sabha_powers',
  'self_governance',
  'education_employment',
  'social_justice',
  'legal_aid',
  'transparency_rti',
  'women_children_rights',
  'cultural_preservation',
];

const PROVISION_TYPES = ['constitution', 'statute', 'regulation', 'rules', 'overview'];
const EDITORIAL_STATUSES = ['draft', 'in_review', 'verified', 'published', 'archived'];

const localizedText = z.object({
  en: z.string().trim().min(2).max(6000),
  te: z.string().trim().max(8000).optional().default(''),
});

const optionalLocalizedText = z.object({
  en: z.string().trim().max(4000).optional().default(''),
  te: z.string().trim().max(5000).optional().default(''),
});

export const listArticlesQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.enum(LEGAL_CATEGORIES).optional(),
  provisionType: z.enum(PROVISION_TYPES).optional(),
  tag: z.string().trim().max(60).optional(),
  article: z.string().trim().max(40).optional(),
  verificationStatus: z
    .enum(['verified', 'pending_verification', 'outdated', 'development_sample', 'archived'])
    .optional(),
  featured: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const manageListQuerySchema = listArticlesQuerySchema.extend({
  editorialStatus: z.enum(EDITORIAL_STATUSES).optional(),
});

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Invalid article slug.'),
});

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier.'),
});

export const assistanceQuerySchema = z.object({
  issue: z
    .enum([
      'land_transfer',
      'forest_claim',
      'gram_sabha',
      'atrocity_safety',
      'public_records',
      'wage_employment',
      'school_education',
      'free_legal_aid',
      'land_acquisition',
    ])
    .optional(),
});

export const createArticleSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/)
      .min(3)
      .max(120),
    title: localizedText,
    category: z.enum(LEGAL_CATEGORIES),
    provisionType: z.enum(PROVISION_TYPES),
    statutoryRef: z.string().trim().min(2).max(240),
    articleNumbers: z.array(z.string().trim().min(1).max(40)).max(30).optional().default([]),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
    jurisdiction: z.string().trim().max(180).optional().default('India'),
    commencementDate: z.string().trim().max(120).optional().default(''),
    amendmentStatus: z.string().trim().max(300).optional().default(''),
    simpleExplanation: localizedText,
    practicalExample: optionalLocalizedText.optional(),
    applicability: localizedText,
    limitations: optionalLocalizedText.optional(),
    authorityToApproach: optionalLocalizedText.optional(),
    responsibleInstitution: z.string().trim().max(240).optional().default(''),
    relatedSlugs: z.array(z.string().trim().max(120)).max(15).optional().default([]),
    sourceIds: z
      .array(z.string().regex(/^[0-9a-fA-F]{24}$/))
      .max(20)
      .optional()
      .default([]),
    featured: z.boolean().optional().default(false),
    faqs: z
      .array(
        z.object({
          question: localizedText,
          answer: localizedText,
        })
      )
      .max(20)
      .optional()
      .default([]),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

export const updateArticleSchema = z
  .object({
    title: localizedText.optional(),
    category: z.enum(LEGAL_CATEGORIES).optional(),
    provisionType: z.enum(PROVISION_TYPES).optional(),
    statutoryRef: z.string().trim().min(2).max(240).optional(),
    articleNumbers: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    jurisdiction: z.string().trim().max(180).optional(),
    commencementDate: z.string().trim().max(120).optional(),
    amendmentStatus: z.string().trim().max(300).optional(),
    simpleExplanation: localizedText.optional(),
    practicalExample: optionalLocalizedText.optional(),
    applicability: localizedText.optional(),
    limitations: optionalLocalizedText.optional(),
    authorityToApproach: optionalLocalizedText.optional(),
    responsibleInstitution: z.string().trim().max(240).optional(),
    relatedSlugs: z.array(z.string().trim().max(120)).max(15).optional(),
    sourceIds: z
      .array(z.string().regex(/^[0-9a-fA-F]{24}$/))
      .max(20)
      .optional(),
    featured: z.boolean().optional(),
    faqs: z
      .array(
        z.object({
          question: localizedText,
          answer: localizedText,
        })
      )
      .max(20)
      .optional(),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

export const verifyArticleSchema = z
  .object({
    reviewNotes: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default('Verified against official primary source.'),
    nextReviewDays: z.coerce.number().int().min(30).max(730).optional().default(180),
  })
  .strict();

export const createSourceSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/),
    title: z.string().trim().min(3).max(260),
    officialUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'Source URL must use https://'),
    publisher: z.string().trim().min(2).max(260),
    actNumber: z.string().trim().max(160).optional().default(''),
    year: z.coerce.number().int().min(1800).max(2100).nullable().optional().default(null),
    jurisdiction: z.string().trim().max(160).optional().default('India'),
    commencementDate: z.string().trim().max(120).optional().default(''),
    amendmentStatus: z.string().trim().max(300).optional().default(''),
    sourceStatus: z
      .enum(['verified_primary', 'pending_verification', 'archived'])
      .optional()
      .default('pending_verification'),
    documentType: z.enum([
      'constitution',
      'central_act',
      'state_act',
      'regulation',
      'rules',
      'judgment',
      'circular',
      'official_guide',
    ]),
  })
  .strict();
