import { z } from 'zod';
import { objectIdSchema } from './objectId.schema.js';

export const paginationSchema = z.object({
  cursor: objectIdSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
