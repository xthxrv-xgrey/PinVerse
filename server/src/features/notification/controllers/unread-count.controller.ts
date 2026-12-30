import type { Request, Response } from 'express';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { notificationService } from '../services/notification.service.js';

export const getUnreadCount = async (req: Request, res: Response) => {
  const result = await notificationService.unreadCount(req.user!._id.toString());
  sendResponse(res, 200, result, 'Unread count fetched successfully');
};
