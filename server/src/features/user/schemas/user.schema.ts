import { z } from 'zod';
import { objectIdSchema } from '#core/schemas/objectId.schema.js';

const reserved = ['me', 'admin', 'search'];

export const searchUsersQuerySchema = z.object({
  q: z
    .string({ error: 'Query must be text' })
    .trim()
    .toLowerCase()
    .min(1, 'Query cannot be empty')
    .max(30, 'Query must be 30 characters or fewer'),
});

export const updateProfileSchema = z
  .strictObject({
    name: z.string().trim().min(1, 'Name cannot be empty').max(60).optional(),
    bio: z.string().trim().max(160).optional(), // match your model's limit
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Username must be at least 3 characters')
      .max(30)
      .regex(/^[a-z0-9_]+$/, 'Use only letters, numbers and _')
      .refine((value) => !reserved.includes(value), 'This username is reserved')
      .optional(),
    followListsPrivate: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export const followListQuerySchema = z.object({
  cursor: z.preprocess((val) => (val === '' ? undefined : val), objectIdSchema.optional()),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
