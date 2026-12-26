import type { Request, Response } from 'express';
import asyncHandler from '#core/utils/asyncHandler.js';
import ApiError from '#core/errors/ApiError.js';
import { sessionDao } from '../dao/session.dao.js';
import ApiResponse from '#core/response/ApiResponse.js';
import { refreshTokenCookie } from '../config/cookie.config.js';

export const logoutController = async (req: Request, res: Response) => {
  const session = req.authSession;

  if (!session) {
    throw new ApiError(401, 'Unauthorized.');
  }

  await sessionDao.deleteById(session._id.toString());

  res.clearCookie('refreshToken', refreshTokenCookie);

  const response = new ApiResponse(200, null, 'Logout successful!');

  res.status(response.statusCode).json(response);
};
