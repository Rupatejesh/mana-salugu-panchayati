import { z } from 'zod';

const MEETING_TYPES = ['ordinary', 'special', 'pesa', 'social_audit', 'gpdp'];
const MEETING_STATUSES = ['scheduled', 'completed', 'adjourned', 'cancelled'];
const RESOLUTION_CATEGORIES = [
  'water',
  'roads',
  'sanitation',
  'education',
  'health',
  'livelihoods',
  'land_forest',
  'welfare',
  'environment',
  'social_audit',
  'other',
];
const IMPLEMENTATION_STATUSES = [
  'proposed',
  'in_progress',
  'completed',
  'deferred',
  'pending_verification',
];
const PROPOSAL_CATEGORIES = [
  'water',
  'roads',
  'sanitation',
  'education',
  'health',
  'agriculture_livelihoods',
  'women_child',
  'tribal_welfare',
  'youth_employment',
  'environment',
  'governance',
  'other',
];
const PROPOSAL_TYPES = ['suggestion', 'development_proposal', 'feedback', 'discussion_topic'];

const localizedText = z.object({
  en: z.string().trim().min(2).max(2000),
  te: z.string().trim().max(2500).optional().default(''),
});

const optionalLocalizedText = z.object({
  en: z.string().trim().max(4000).optional().default(''),
  te: z.string().trim().max(5000).optional().default(''),
});

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier.'),
});

export const trackProposalBodySchema = z
  .object({
    trackingCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^PRP-\d{4}-\d{6}$/, 'Invalid proposal tracking code.'),
    lookupToken: z.string().trim().min(6, 'Lookup PIN is required.').max(64),
  })
  .strict();

export const listMeetingsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  meetingType: z.enum(MEETING_TYPES).optional(),
  status: z.enum(MEETING_STATUSES).optional(),
  financialYear: z.string().trim().max(16).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const listResolutionsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(RESOLUTION_CATEGORIES).optional(),
  implementationStatus: z.enum(IMPLEMENTATION_STATUSES).optional(),
  financialYear: z.string().trim().max(16).optional(),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const listProposalsQuerySchema = z.object({
  category: z.enum(PROPOSAL_CATEGORIES).optional(),
  wardId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createMeetingSchema = z
  .object({
    meetingNumber: z.string().trim().min(2).max(60),
    title: localizedText,
    meetingType: z.enum(MEETING_TYPES).optional().default('ordinary'),
    financialYear: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/, 'Use YYYY-YY format e.g. 2026-27'),
    scheduledDate: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    timeLabel: z.string().trim().max(60).optional().default(''),
    venue: localizedText,
    agendaItems: z
      .array(
        z.object({
          order: z.coerce.number().int().min(1),
          title: localizedText,
          notes: optionalLocalizedText.optional(),
        })
      )
      .max(30)
      .optional()
      .default([]),
    minutesSummary: optionalLocalizedText.optional(),
    publicDocuments: z
      .array(
        z.object({
          title: localizedText,
          url: z
            .string()
            .trim()
            .url()
            .refine((u) => u.startsWith('https://'), 'Document URL must use https://'),
          docType: z
            .enum([
              'notice',
              'agenda',
              'minutes',
              'resolution',
              'action_taken',
              'audit_report',
              'gpdp',
            ])
            .optional()
            .default('notice'),
          version: z.coerce.number().int().min(1).optional().default(1),
        })
      )
      .max(20)
      .optional()
      .default([]),
    status: z.enum(MEETING_STATUSES).optional().default('scheduled'),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

// Partial PATCH schema WITHOUT .default(...) so omitted fields never overwrite existing data.
export const updateMeetingSchema = z
  .object({
    title: localizedText.optional(),
    meetingType: z.enum(MEETING_TYPES).optional(),
    financialYear: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
    scheduledDate: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    timeLabel: z.string().trim().max(60).optional(),
    venue: localizedText.optional(),
    agendaItems: z
      .array(
        z.object({
          order: z.coerce.number().int().min(1),
          title: localizedText,
          notes: optionalLocalizedText.optional(),
        })
      )
      .max(30)
      .optional(),
    minutesSummary: optionalLocalizedText.optional(),
    publicDocuments: z
      .array(
        z.object({
          title: localizedText,
          url: z
            .string()
            .trim()
            .url()
            .refine((u) => u.startsWith('https://'), 'Document URL must use https://'),
          docType: z.enum([
            'notice',
            'agenda',
            'minutes',
            'resolution',
            'action_taken',
            'audit_report',
            'gpdp',
          ]),
          version: z.coerce.number().int().min(1),
        })
      )
      .max(20)
      .optional(),
    status: z.enum(MEETING_STATUSES).optional(),
    changeSummary: z.string().trim().max(300).optional(),
  })
  .strict();

export const createResolutionSchema = z
  .object({
    meetingId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .nullable()
      .optional(),
    wardId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .nullable()
      .optional(),
    resolutionNumber: z.string().trim().min(2).max(60),
    financialYear: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}$/),
    category: z.enum(RESOLUTION_CATEGORIES).optional().default('other'),
    title: localizedText,
    summary: localizedText,
    implementationStatus: z
      .enum(IMPLEMENTATION_STATUSES)
      .optional()
      .default('pending_verification'),
    actionTakenNote: optionalLocalizedText.optional(),
    documentUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'Document URL must use https://')
      .optional()
      .or(z.literal('')),
    editorialStatus: z
      .enum(['draft', 'approved', 'published', 'archived'])
      .optional()
      .default('draft'),
  })
  .strict();

export const updateResolutionSchema = z
  .object({
    implementationStatus: z.enum(IMPLEMENTATION_STATUSES).optional(),
    actionTakenNote: optionalLocalizedText.optional(),
    editorialStatus: z.enum(['draft', 'approved', 'published', 'archived']).optional(),
  })
  .strict();

export const createProposalSchema = z
  .object({
    wardId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .nullable()
      .optional(),
    category: z.enum(PROPOSAL_CATEGORIES).default('other'),
    proposalType: z.enum(PROPOSAL_TYPES).default('suggestion'),
    title: z.string().trim().min(5).max(160),
    description: z.string().trim().min(10).max(2000),
    privacyAccepted: z.boolean().refine((v) => v === true, 'Privacy notice must be accepted.'),
  })
  .strict();

export const reviewProposalSchema = z
  .object({
    moderationStatus: z.enum(['pending', 'approved', 'flagged', 'hidden']),
    status: z
      .enum(['submitted', 'under_review', 'forwarded_to_gpdp', 'addressed', 'archived'])
      .optional(),
    responseText: z.string().trim().max(1000).optional(),
  })
  .strict();
