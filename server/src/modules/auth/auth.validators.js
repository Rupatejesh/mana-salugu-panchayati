import { z } from 'zod';

/**
 * Strict registration schema — `.strict()` actively rejects any attempt to pass
 * privileged fields such as `role`, `roleId`, `status`, or `assignedWardIds`.
 */
export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^[+\d\s-]*$/, 'Phone may contain digits, spaces, + or -')
      .optional()
      .default(''),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/\d/, 'Password must include at least one number'),
    preferredLang: z.enum(['te', 'en']).optional().default('te'),
    privacyAccepted: z
      .boolean()
      .refine((v) => v === true, 'You must accept the privacy notice to create an account.'),
    emailUpdates: z.boolean().optional().default(false),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required').max(128),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^[+\d\s-]*$/)
      .optional(),
    preferredLang: z.enum(['te', 'en']).optional(),
    emailUpdates: z.boolean().optional(),
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(24, 'Reset token is invalid').max(128),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/\d/, 'Password must include at least one number'),
  })
  .strict();
