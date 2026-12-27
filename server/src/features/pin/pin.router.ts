import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { uploadSingleImage } from '#core/middlewares/upload.middleware.js';
import {
  createPin,
  getPin,
  getFeed,
  deletePin,
  searchPins,
  similarPins,
} from './controllers/index.controller.js';

const router = Router();

router.get('/', asyncHandler(getFeed));
router.get('/search', asyncHandler(searchPins));
router.get('/:id/similar', asyncHandler(similarPins));
router.get('/:id', asyncHandler(getPin));
router.post('/', authMiddleware, uploadSingleImage, asyncHandler(createPin));
router.delete('/:id', authMiddleware, asyncHandler(deletePin));

export default router;
