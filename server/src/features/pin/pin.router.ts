import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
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
router.get('/', feedLimiter, asyncHandler(getFeed));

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
router.get('/:id', getPinLimiter, asyncHandler(getPin));

// Protected operations
router.post('/', authMiddleware, createPinLimiter, uploadSingleImage, asyncHandler(createPin));
router.delete('/:id', authMiddleware, deletePinLimiter, asyncHandler(deletePin));

export default router;
