import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import type { Request, Response } from 'express';

export const meController = (req: Request, res: Response) => {
  const user = req.user;

  if (!user) {
    throw new ApiError(401, 'Unauthorized.');
  }

  const safeUser = {
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    followListsPrivate: Boolean(user.followListsPrivate),
  };

  sendResponse(res, 200, { user: safeUser }, 'User fetched successfully!');
};
