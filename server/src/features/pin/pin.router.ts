import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { uploadSingleImage } from '#core/middlewares/upload.middleware.js';
import {
  searchPinsLimiter,
  imageSearchLimiter,
  generateTitleLimiter,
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
} from './controllers/index.controller.js';

const router = Router();

// Feed
router.get('/', asyncHandler(getFeed));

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
router.get('/:id/similar', asyncHandler(similarPins));
router.get('/:id', asyncHandler(getPin));

// Protected operations
router.post('/', authMiddleware, uploadSingleImage, asyncHandler(createPin));
router.delete('/:id', authMiddleware, asyncHandler(deletePin));

export default router;
