import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sessionDao } from '../dao/session.dao.js';
import { refreshTokenCookie } from '../config/cookie.config.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const logoutController = async (req: Request, res: Response) => {
  const session = req.authSession;

  if (!session) {
    throw new ApiError(401, 'Unauthorized.');
  }

  await sessionDao.deleteById(session._id.toString());

  res.clearCookie('refreshToken', refreshTokenCookie);

  sendResponse(res, 200, null, 'Logout successful!');
};
