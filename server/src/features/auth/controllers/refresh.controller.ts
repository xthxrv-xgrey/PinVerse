import type { Request, Response } from 'express';

import ApiError from '#core/errors/ApiError.js';

import { refreshService } from '../services/refresh.service.js';
import { refreshTokenCookie } from '../config/cookie.config.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const refreshController = async (req: Request, res: Response): Promise<void> => {
  const oldRefreshToken = req.cookies.refreshToken;

  if (!oldRefreshToken) {
    throw new ApiError(401, 'Unauthorized.');
  }

  const { accessToken, refreshToken } = await refreshService({
    refreshToken: oldRefreshToken,
  });

  if (refreshToken) {
    res.cookie('refreshToken', refreshToken, refreshTokenCookie);
  }

  sendResponse(res, 200, { accessToken }, 'Tokens refreshed successfully');
};
