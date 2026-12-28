import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { boardPinsQuerySchema, objectIdSchema } from '../schemas/board.schema.js';

export const getBoardPins = async (req: Request, res: Response) => {
  const boardId = objectIdSchema.safeParse(req.params.boardId);
  const query = boardPinsQuerySchema.safeParse(req.query);
  if (!boardId.success || !query.success) throw new ApiError(400, 'Invalid request');

  const board = await boardDao.findVisible(boardId.data, req.user?._id.toString());
  if (!board) throw new ApiError(404, 'Board not found');

  const result = await boardDao.findPins(boardId.data, query.data.limit, query.data.cursor);
  sendResponse(res, 200, result, 'Board pins fetched successfully');
};
