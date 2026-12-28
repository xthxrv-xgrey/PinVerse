// Method	Route	Purpose	Access
// // POST	/boards	Create	Logged in
// GET	/boards/me?pinId=	My boards, marking those with this pin	Logged in
// GET	/users/:userId/boards	A user's public boards	Anyone
// GET	/boards/:boardId	Board details	Public, or owner
// // PATCH	/boards/:boardId	Rename, edit	Owner
// // DELETE	/boards/:boardId	Delete board	Owner
// GET	/boards/:boardId/pins?cursor=&limit=	Pins in a board	Public, or owner
// // PUT	/boards/:boardId/pins/:pinId	Save pin	Owner
// // DELETE	/boards/:boardId/pins/:pinId	Unsave pin	Owner

import { Router } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import {
  createBoard,
  updateBoard,
  deleteBoard,
  savePinInBoard,
  deletePinInBoard,
} from './controllers/index.controller.js';

const router = Router();

router.post('/boards', authMiddleware, asyncHandler(createBoard));
router.patch('/boards/:boardId', authMiddleware, asyncHandler(updateBoard));
router.delete('/boards/:boardId', authMiddleware, asyncHandler(deleteBoard));
router.put('/boards/:boardId/pins/:pinId', authMiddleware, asyncHandler(savePinInBoard));
router.delete('/boards/:boardId/pins/:pinId', authMiddleware, asyncHandler(deletePinInBoard));

export default router;
