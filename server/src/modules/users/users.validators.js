import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const userIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid user ID format'),
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(['active', 'suspended', 'deleted']).optional(),
  roleKey: z.string().trim().lowercase().max(64).optional(),
  q: z.string().trim().max(100).optional(),
});

export const updateUserStatusSchema = z
  .object({
    status: z.enum(['active', 'suspended']),
    reason: z.string().trim().min(3, 'Provide a brief audit reason').max(500).optional(),
  })
  .strict();

export const updateUserRoleSchema = z
  .object({
    roleKey: z.string().trim().lowercase().min(2).max(64),
    assignedWardIds: z.array(z.string().regex(objectIdRegex, 'Invalid ward ID')).max(50).optional(),
    reason: z.string().trim().min(3, 'Provide a brief audit reason').max(500).optional(),
  })
  .strict();
