import { z } from 'zod';
import { objectIdSchema } from '#core/schemas/objectId.schema.js';

export const createPinBodySchema = z.object({
  title: z
    .string({ error: 'Title must be text' })
    .trim()
    .max(100, 'Title must be less than 100 characters')
    .default(''),
});

export const pinIdParamsSchema = z.object({
  id: objectIdSchema,
});

export const feedQuerySchema = z.object({
  cursor: z.preprocess((val) => (val === '' ? undefined : val), objectIdSchema.optional()),
});

export const searchPinsQuerySchema = z.object({
  q: z
    .string({ error: 'Query must be 1-200 characters' })
    .trim()
    .min(1, 'Query must be 1-200 characters')
    .max(200, 'Query must be 1-200 characters'),
});

export const createCommentBodySchema = z.object({
  text: z
    .string({ error: 'Comment must be text' })
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(300, 'Comment must be 300 characters or fewer'),
});

export const commentListQuerySchema = z.object({
  cursor: z.preprocess((val) => (val === '' ? undefined : val), objectIdSchema.optional()),
});

export const commentIdParamsSchema = z.object({
  id: objectIdSchema,
  commentId: objectIdSchema,
});
