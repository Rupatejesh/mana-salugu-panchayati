import { z } from 'zod';
import {
  GRIEVANCE_CATEGORIES,
  GRIEVANCE_PRIORITIES,
  GRIEVANCE_STATUSES,
} from '../../models/index.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const grievanceIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid grievance ID format'),
});

const baseSubmitFields = {
  wardId: z.string().regex(objectIdRegex, 'Select a valid ward'),
  category: z.enum(GRIEVANCE_CATEGORIES),
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address')
    .max(160)
    .optional()
    .or(z.literal('')),
  geoConsent: z.boolean().optional().default(false),
  geoPoint: z
    .object({
      type: z.literal('Point').default('Point'),
      coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    })
    .optional(),
};

export const guestSubmitSchema = z
  .object({
    ...baseSubmitFields,
    privacyAccepted: z
      .boolean()
      .refine((v) => v === true, 'Please accept the privacy notice before submitting.'),
  })
  .strict();

export const authSubmitSchema = z.object(baseSubmitFields).strict();

export const trackGrievanceSchema = z
  .object({
    trackingCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^SLG-\d{4}-\d{6}$/, 'Enter a valid tracking code (e.g. SLG-2026-123456)'),
    lookupToken: z.string().trim().min(6, 'Lookup PIN/token is required').max(128),
  })
  .strict();

export const listGrievancesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(GRIEVANCE_STATUSES).optional(),
  category: z.enum(GRIEVANCE_CATEGORIES).optional(),
  priority: z.enum(GRIEVANCE_PRIORITIES).optional(),
  wardId: z.string().regex(objectIdRegex).optional(),
});

export const assignGrievanceSchema = z
  .object({
    assignedTo: z.string().regex(objectIdRegex, 'Invalid assignee ID'),
    department: z.string().trim().max(120).optional().default(''),
    priority: z.enum(GRIEVANCE_PRIORITIES).optional(),
    slaDueDate: z.string().datetime().optional(),
    note: z.string().trim().max(1000).optional().default(''),
  })
  .strict();

export const updateStatusSchema = z
  .object({
    status: z.enum(GRIEVANCE_STATUSES),
    note: z.string().trim().max(2000).optional().default(''),
    isInternal: z.boolean().optional().default(false),
    resolutionSummary: z.string().trim().max(2000).optional(),
  })
  .strict();

export const addNoteSchema = z
  .object({
    note: z.string().trim().min(2, 'Note cannot be empty').max(2000),
    isInternal: z.boolean().optional().default(true),
  })
  .strict();

export const feedbackSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).optional().default(''),
    lookupToken: z.string().trim().max(128).optional(),
  })
  .strict();

export const reopenSchema = z
  .object({
    reason: z.string().trim().min(5, 'Please explain why you are reopening').max(1000),
  })
  .strict();
