import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';

export const getUserProfile = async (req: Request, res: Response) => {
  const username = String(req.params.username).toLowerCase();

  const user = await userDao.findPublicProfile(username);
  if (!user) throw new ApiError(404, 'User not found');

  sendResponse(res, 200, { user }, 'Profile fetched successfully');
};
