import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { objectIdSchema } from '../schemas/board.schema.js';

export const deletePinInBoard = async (req: Request, res: Response) => {
  const boardId = objectIdSchema.safeParse(req.params.boardId);
  const pinId = objectIdSchema.safeParse(req.params.pinId);
  if (!boardId.success || !pinId.success) throw new ApiError(400, 'Invalid id');

  const status = await boardDao.deletePin(boardId.data, pinId.data, req.user!._id.toString());

  if (status === 'board-not-found') throw new ApiError(404, 'Board not found');

  sendResponse(
    res,
    200,
    {},
    status === 'removed' ? 'Pin removed from board' : 'Pin is not in this board'
  );
};
