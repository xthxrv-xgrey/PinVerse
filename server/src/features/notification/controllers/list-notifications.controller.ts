import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { notificationService } from '../services/notification.service.js';
import { notificationListQuerySchema } from '../schemas/notification.schema.js';

export const listNotifications = async (req: Request, res: Response) => {
  const query = notificationListQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, query.error.issues[0]?.message ?? 'Invalid cursor');

  const result = await notificationService.list(req.user!._id.toString(), query.data.cursor);
  sendResponse(res, 200, result, 'Notifications fetched successfully');
};
