import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { optionalAuth } from '#core/middlewares/optional-auth.middleware.js';
import { uploadSingleImage } from '#core/middlewares/upload.middleware.js';
import {
  updateProfileLimiter,
  updateAvatarLimiter,
  userProfileLimiter,
  userPinsLimiter,
  userBoardsLimiter,
  followUserLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  followUser,
  getUserBoards,
  getUserPins,
  getUserProfile,
  unfollowUser,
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
router.get('/:username', optionalAuth, userProfileLimiter, asyncHandler(getUserProfile));
router.get('/:username/pins', userPinsLimiter, asyncHandler(getUserPins)); // ?cursor=
router.get('/:username/boards', userBoardsLimiter, asyncHandler(getUserBoards)); // public boards only

// follow (logged in; no follower/following list routes)
router.put('/:username/follow', authMiddleware, followUserLimiter, asyncHandler(followUser));
router.delete('/:username/follow', authMiddleware, followUserLimiter, asyncHandler(unfollowUser));

export default router;
