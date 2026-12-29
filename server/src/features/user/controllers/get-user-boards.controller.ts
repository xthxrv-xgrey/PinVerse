import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../../board/dao/board.dao.js';
import { userDao } from '../dao/user.dao.js';

export const getUserBoards = async (req: Request, res: Response) => {
  const user = await userDao.findPublicProfile(String(req.params.username).toLowerCase());
  if (!user) throw new ApiError(404, 'User not found');

  const boards = await boardDao.findPublicByUser(user._id.toString());
  sendResponse(res, 200, { boards }, 'User boards fetched successfully');
};
