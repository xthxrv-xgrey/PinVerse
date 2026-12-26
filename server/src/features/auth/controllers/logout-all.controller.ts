import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sessionDao } from '../dao/session.dao.js';
import { refreshTokenCookie } from '../config/cookie.config.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const logoutAllController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Unauthorized.');
  }

  await sessionDao.deleteAllByUserId(req.user._id.toString());

  res.clearCookie('refreshToken', refreshTokenCookie);

  sendResponse(res, 200, null, 'Logged out from all devices successfully!');
};
