import { z } from 'zod';

export const oauthCallbackQuerySchema = z.object({
  state: z.string().min(1),
});
