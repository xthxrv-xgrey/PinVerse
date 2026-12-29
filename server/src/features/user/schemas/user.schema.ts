import { z } from 'zod';

const reserved = ['me', 'admin'];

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
  })
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
