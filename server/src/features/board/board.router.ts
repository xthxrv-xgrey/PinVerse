import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { optionalAuth } from '#core/middlewares/optional-auth.middleware.js';
import {
  createBoardLimiter,
  myBoardsLimiter,
  boardReadLimiter,
  updateBoardLimiter,
  deleteBoardLimiter,
  boardPinsLimiter,
  savePinInBoardLimiter,
  deletePinInBoardLimiter,
} from '#core/middlewares/rateLimit.middleware.js';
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
router.post('/', authMiddleware, createBoardLimiter, asyncHandler(createBoard));
router.get('/me', authMiddleware, myBoardsLimiter, asyncHandler(getMyBoards)); // ?pinId= | keep above /:boardId
router.get('/:boardId', optionalAuth, boardReadLimiter, asyncHandler(getBoard)); // public, or owner
router.patch('/:boardId', authMiddleware, updateBoardLimiter, asyncHandler(updateBoard));
router.delete('/:boardId', authMiddleware, deleteBoardLimiter, asyncHandler(deleteBoard));

// pins in a board
router.get('/:boardId/pins', optionalAuth, boardPinsLimiter, asyncHandler(getBoardPins)); // ?cursor=&limit=
router.put('/:boardId/pins/:pinId', authMiddleware, savePinInBoardLimiter, asyncHandler(savePinInBoard));
router.delete(
  '/:boardId/pins/:pinId',
  authMiddleware,
  deletePinInBoardLimiter,
  asyncHandler(deletePinInBoard)
);

export default router;
