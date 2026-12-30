import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';
import { followService } from '../services/follow.service.js';

export const getUserProfile = async (req: Request, res: Response) => {
  const username = String(req.params.username).toLowerCase();

  const user = await userDao.findPublicProfile(username);
  if (!user) throw new ApiError(404, 'User not found');

  const stats = await followService.getStats(user._id.toString(), req.user?._id.toString());

  sendResponse(
    res,
    200,
    { user: { ...user, followListsPrivate: Boolean(user.followListsPrivate), ...stats } },
    'Profile fetched successfully'
  );
};
