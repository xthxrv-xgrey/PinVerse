import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { myBoardsQuerySchema } from '../schemas/board.schema.js';

export const getMyBoards = async (req: Request, res: Response) => {
  const query = myBoardsQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, 'Invalid pin id');

  const boards = await boardDao.findMine(req.user!._id.toString(), query.data.pinId);
  sendResponse(res, 200, { boards }, 'Boards fetched successfully');
};
