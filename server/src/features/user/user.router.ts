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
  searchUsersLimiter,
  userFollowersLimiter,
  userFollowingLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  followUser,
  getFollowers,
  getFollowing,
  getUserBoards,
  getUserPins,
  getUserProfile,
  searchUsers,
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

// public (keep /search before /:username)
router.get('/search', searchUsersLimiter, asyncHandler(searchUsers));
router.get('/:username', optionalAuth, userProfileLimiter, asyncHandler(getUserProfile));
router.get('/:username/pins', userPinsLimiter, asyncHandler(getUserPins)); // ?cursor=
router.get('/:username/boards', userBoardsLimiter, asyncHandler(getUserBoards)); // public boards only

// follow (logged in for mutations; optionalAuth for privacy-aware lists)
router.get(
  '/:username/followers',
  optionalAuth,
  userFollowersLimiter,
  asyncHandler(getFollowers)
);
router.get(
  '/:username/following',
  optionalAuth,
  userFollowingLimiter,
  asyncHandler(getFollowing)
);
router.put('/:username/follow', authMiddleware, followUserLimiter, asyncHandler(followUser));
router.delete('/:username/follow', authMiddleware, followUserLimiter, asyncHandler(unfollowUser));

export default router;
