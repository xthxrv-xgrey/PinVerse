import { z } from 'zod';
import { objectIdSchema } from '#core/schemas/objectId.schema.js';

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

export const myBoardsQuerySchema = z.object({
  pinId: objectIdSchema.optional(),
});

export const boardPinsQuerySchema = z.object({
  cursor: objectIdSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;

export { objectIdSchema } from '#core/schemas/objectId.schema.js';

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
