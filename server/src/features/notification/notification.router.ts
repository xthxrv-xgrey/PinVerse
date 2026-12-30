import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import {
  listNotificationsLimiter,
  unreadNotificationsLimiter,
  markNotificationsReadLimiter,
  markNotificationReadLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  listNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from './controllers/index.controller.js';

// mounted at /api/v1/notifications
const router = Router();

router.get('/', authMiddleware, listNotificationsLimiter, asyncHandler(listNotifications));
router.get(
  '/unread-count',
  authMiddleware,
  unreadNotificationsLimiter,
  asyncHandler(getUnreadCount)
);
router.post(
  '/read-all',
  authMiddleware,
  markNotificationsReadLimiter,
  asyncHandler(markAllNotificationsRead)
);
router.post(
  '/:id/read',
  authMiddleware,
  markNotificationReadLimiter,
  asyncHandler(markNotificationRead)
);

export default router;
