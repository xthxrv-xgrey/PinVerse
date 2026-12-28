import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { objectIdSchema } from '../schemas/board.schema.js';

export const deleteBoard = async (req: Request, res: Response) => {
  const result = objectIdSchema.safeParse(req.params.boardId);
  if (!result.success) throw new ApiError(400, 'Invalid board id');

  const deleted = await boardDao.deleteWithPins(result.data, req.user!._id.toString());
  if (!deleted) throw new ApiError(404, 'Board not found');

  sendResponse(res, 200, {}, 'Board deleted successfully');
};
