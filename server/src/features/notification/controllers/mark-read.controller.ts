import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { notificationService } from '../services/notification.service.js';
import { notificationIdParamsSchema } from '../schemas/notification.schema.js';

export const markNotificationRead = async (req: Request, res: Response) => {
  const params = notificationIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  const notification = await notificationService.markRead(params.data.id, req.user!._id.toString());
  sendResponse(res, 200, { notification }, 'Notification marked as read');
};
