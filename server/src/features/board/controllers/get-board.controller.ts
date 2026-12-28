import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { objectIdSchema } from '../schemas/board.schema.js';

export const getBoard = async (req: Request, res: Response) => {
  const boardId = objectIdSchema.safeParse(req.params.boardId);
  if (!boardId.success) throw new ApiError(400, 'Invalid board id');

  const board = await boardDao.findVisible(boardId.data, req.user?._id.toString());
  if (!board) throw new ApiError(404, 'Board not found');

  sendResponse(res, 200, { board }, 'Board fetched successfully');
};
