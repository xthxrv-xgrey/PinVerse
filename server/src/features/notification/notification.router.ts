import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import {
  listNotificationsLimiter,
  unreadNotificationsLimiter,
  markNotificationsReadLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  listNotifications,
  getUnreadCount,
  markAllNotificationsRead,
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

export default router;
