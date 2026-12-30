import { z } from 'zod';
import { objectIdSchema } from '#core/schemas/objectId.schema.js';

export const notificationListQuerySchema = z.object({
  cursor: z.preprocess((val) => (val === '' ? undefined : val), objectIdSchema.optional()),
});

export const notificationIdParamsSchema = z.object({
  id: objectIdSchema,
});
