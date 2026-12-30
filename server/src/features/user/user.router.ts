import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { uploadSingleImage } from '#core/middlewares/upload.middleware.js';
import {
  updateProfileLimiter,
  updateAvatarLimiter,
  userProfileLimiter,
  userPinsLimiter,
  userBoardsLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  getUserBoards,
  getUserPins,
  getUserProfile,
  updateAvatar,
  updateProfile,
} from './controllers/index.controller.js';

// mounted at /api/v1/users
const router = Router();

// own account (logged in)
router.patch('/me', authMiddleware, updateProfileLimiter, asyncHandler(updateProfile)); // name, bio, username
router.patch(
  '/me/avatar',
  authMiddleware,
  updateAvatarLimiter,
  uploadSingleImage,
  asyncHandler(updateAvatar)
);

// public
router.get('/:username', userProfileLimiter, asyncHandler(getUserProfile));
router.get('/:username/pins', userPinsLimiter, asyncHandler(getUserPins)); // ?cursor=
router.get('/:username/boards', userBoardsLimiter, asyncHandler(getUserBoards)); // public boards only

export default router;
