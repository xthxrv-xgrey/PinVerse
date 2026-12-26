import type { Request, Response, NextFunction } from 'express';
import ApiError from '#core/errors/ApiError.js';

export const googleProfileMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    return next(new ApiError(401, 'Google authentication failed'));
  }

  req.googleUser = req.user as unknown as import('passport-google-oauth20').Profile;

  next();
};
