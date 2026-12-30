import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { optionalAuth } from '#core/middlewares/optional-auth.middleware.js';
import { uploadSingleImage } from '#core/middlewares/upload.middleware.js';
import {
  feedLimiter,
  searchPinsLimiter,
  imageSearchLimiter,
  generateTitleLimiter,
  getPinLimiter,
  similarPinsLimiter,
  createPinLimiter,
  deletePinLimiter,
  likePinLimiter,
  viewPinLimiter,
  listCommentsLimiter,
  createCommentLimiter,
  deleteCommentLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
import {
  createPin,
  getPin,
  getFeed,
  deletePin,
  searchPins,
  similarPins,
  searchPinsByImage,
  generatePinTitle,
  likePin,
  unlikePin,
  recordPinView,
  listComments,
  createComment,
  deleteComment,
} from './controllers/index.controller.js';

const router = Router();

// Feed
router.get('/', optionalAuth, feedLimiter, asyncHandler(getFeed));

// Search
router.get('/search', searchPinsLimiter, asyncHandler(searchPins));
router.post(
  '/search/image',
  authMiddleware,
  imageSearchLimiter,
  uploadSingleImage,
  asyncHandler(searchPinsByImage)
);

// AI utilities
router.post(
  '/generate-title',
  authMiddleware,
  generateTitleLimiter,
  uploadSingleImage,
  asyncHandler(generatePinTitle)
);

// Pin operations
router.get('/:id/similar', similarPinsLimiter, asyncHandler(similarPins));
router.get('/:id/comments', listCommentsLimiter, asyncHandler(listComments));
router.get('/:id', optionalAuth, getPinLimiter, asyncHandler(getPin));

// Protected operations
router.post('/', authMiddleware, createPinLimiter, uploadSingleImage, asyncHandler(createPin));
router.delete('/:id', authMiddleware, deletePinLimiter, asyncHandler(deletePin));
router.put('/:id/like', authMiddleware, likePinLimiter, asyncHandler(likePin));
router.delete('/:id/like', authMiddleware, likePinLimiter, asyncHandler(unlikePin));
router.post('/:id/view', authMiddleware, viewPinLimiter, asyncHandler(recordPinView));
router.post('/:id/comments', authMiddleware, createCommentLimiter, asyncHandler(createComment));
router.delete(
  '/:id/comments/:commentId',
  authMiddleware,
  deleteCommentLimiter,
  asyncHandler(deleteComment)
);

export default router;
