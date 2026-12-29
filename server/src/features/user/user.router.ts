import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { getUserBoards, getUserPins, getUserProfile } from './controllers/index.controller.js';

// mounted at /api/v1/users
const router = Router();

// own account (logged in)
// router.patch('/me', authMiddleware, asyncHandler(updateProfile)); // name, bio, username
// router.patch('/me/avatar', authMiddleware, uploadSingleImage, asyncHandler(updateAvatar));

// public
router.get('/:username', asyncHandler(getUserProfile));
router.get('/:username/pins', asyncHandler(getUserPins)); // ?cursor=
router.get('/:username/boards', asyncHandler(getUserBoards)); // public boards only

export default router;
