import { z } from 'zod';

export const createBoardSchema = z.strictObject({
  name: z
    .string({ error: 'Name is required and must be text' })
    .trim()
    .min(1, 'Name cannot be empty')
    .max(50, 'Name must be at most 50 characters'),
  description: z
    .string({ error: 'Description must be text' })
    .trim()
    .max(300, 'Description must be at most 300 characters')
    .default(''),
  isPrivate: z.boolean({ error: 'isPrivate must be true or false' }).default(false),
});

export const updateBoardSchema = z
  .strictObject({
    name: z
      .string({ error: 'Name must be text' })
      .trim()
      .min(1, 'Name cannot be empty')
      .max(50, 'Name must be at most 50 characters')
      .optional(),
    description: z
      .string({ error: 'Description must be text' })
      .trim()
      .max(300, 'Description must be at most 300 characters')
      .optional(),
    isPrivate: z.boolean({ error: 'isPrivate must be true or false' }).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
