import type { Request, Response } from 'express';

import ApiError from '#core/errors/ApiError.js';
import ApiResponse from '#core/response/ApiResponse.js';

import { refreshService } from '../services/refresh.service.js';
import { refreshTokenCookie } from '../config/cookie.config.js';

export const refreshController = async (req: Request, res: Response): Promise<void> => {
  const oldRefreshToken = req.cookies.refreshToken;

  if (!oldRefreshToken) {
    throw new ApiError(401, 'Unauthorized.');
  }

  const { accessToken, refreshToken } = await refreshService({
    refreshToken: oldRefreshToken,
  });

  res.cookie('refreshToken', refreshToken, refreshTokenCookie);

  const response = new ApiResponse(200, { accessToken }, 'Tokens refreshed successfully');

  res.status(response.statusCode).json(response);
};
