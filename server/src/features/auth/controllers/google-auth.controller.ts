import type { Request, Response } from 'express';

import { userDao } from '#features/user/dao/user.dao.js';
import ApiError from '#core/errors/ApiError.js';

import { loginService } from '../services/login.service.js';
import { refreshTokenCookie } from '../config/cookie.config.js';
import env from '#config/env.js';
import { withUniqueUsername } from '#features/user/utils/username.util.js';

export const googleAuthController = async (req: Request, res: Response): Promise<void> => {
  const googleUser = req.googleUser;

  if (!googleUser) {
    throw new ApiError(401, 'Google authentication failed');
  }

  const primaryEmail = googleUser.emails?.[0];
  const email = primaryEmail?.value;

  if (!email) {
    throw new ApiError(400, 'Google account email not found');
  }

  if (primaryEmail.verified !== true) {
    throw new ApiError(403, 'Google account email is not verified');
  }

  const trimmedName = (googleUser.displayName ?? '').trim().slice(0, 60);

  let user = await userDao.findByEmail(email);

  if (!user) {
    user = await withUniqueUsername((username) =>
      userDao.createGoogleUser({
        username,
        fullname: trimmedName || username,
        email,
        googleId: googleUser.id,
        picture: googleUser.photos?.[0]?.value ?? '',
      })
    );
  } else if (user.googleId && user.googleId !== googleUser.id) {
    throw new ApiError(403, 'Account mismatch');
  } else if (!user.googleId) {
    user.googleId = googleUser.id;
    await user.save();
  }

  const { refreshToken } = await loginService({
    userId: user._id.toString(),
    userAgent: req.headers['user-agent'] ?? '',
    ipAddress: req.ip ?? '',
  });

  res.cookie('refreshToken', refreshToken, refreshTokenCookie);

  res.redirect(env.CLIENT_URL);
};
