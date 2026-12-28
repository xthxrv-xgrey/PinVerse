import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { optionalAuth } from '#core/middlewares/optional-auth.middleware.js';
import {
  createBoard,
  getMyBoards,
  getBoard,
  updateBoard,
  deleteBoard,
  getBoardPins,
  savePinInBoard,
  deletePinInBoard,
} from './controllers/index.controller.js';

// mounted at /api/v1/boards
const router = Router();

// boards
router.post('/', authMiddleware, asyncHandler(createBoard));
router.get('/me', authMiddleware, asyncHandler(getMyBoards)); // ?pinId= | keep above /:boardId
router.get('/:boardId', optionalAuth, asyncHandler(getBoard)); // public, or owner
router.patch('/:boardId', authMiddleware, asyncHandler(updateBoard));
router.delete('/:boardId', authMiddleware, asyncHandler(deleteBoard));

// pins in a board
router.get('/:boardId/pins', optionalAuth, asyncHandler(getBoardPins)); // ?cursor=&limit=
router.put('/:boardId/pins/:pinId', authMiddleware, asyncHandler(savePinInBoard));
router.delete('/:boardId/pins/:pinId', authMiddleware, asyncHandler(deletePinInBoard));

export default router;
