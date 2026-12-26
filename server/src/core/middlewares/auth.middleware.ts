import type { Request, Response, NextFunction } from 'express';
import type { JwtPayload } from 'jsonwebtoken';
import jwt from 'jsonwebtoken';

import env from '#config/env.js';

import { userDao } from '#features/user/dao/user.dao.js';
import { sessionDao } from '#features/auth/dao/session.dao.js';

import type { UserDocument } from '#features/user/models/user.model.js';
import type { SessionDocument } from '#features/auth/models/session.model.js';

import ApiError from '#core/errors/ApiError.js';
import type { AccessTokenPayload } from '#features/auth/types/token-payload.types.js';

/**
 * Validates the decoded access token payload.
 */
const isAccessTokenPayload = (payload: string | JwtPayload): payload is AccessTokenPayload => {
  return (
    typeof payload !== 'string' &&
    typeof payload.userId === 'string' &&
    typeof payload.sessionId === 'string' &&
    payload.type === 'access'
  );
};

/**
 * Verifies the access token and attaches the authenticated
 * user and session documents to the request.
 */
export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized access. No token provided.');
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      throw new ApiError(401, 'Unauthorized access. No token provided.');
    }

    let decoded: string | JwtPayload;

    try {
      decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
        algorithms: ['HS256'],
      });
    } catch {
      throw new ApiError(401, 'Invalid or expired access token.');
    }

    if (!isAccessTokenPayload(decoded)) {
      throw new ApiError(401, 'Invalid access token payload.');
    }

    const [user, session] = await Promise.all([
      userDao.findById(decoded.userId),
      sessionDao.findById(decoded.sessionId),
    ]);

    if (!user) {
      throw new ApiError(401, 'Invalid authentication credentials.');
    }

    if (!session || session.userId.toString() !== user._id.toString()) {
      throw new ApiError(401, 'Invalid or expired session.');
    }

    req.user = user as UserDocument;
    req.authSession = session as SessionDocument;

    next();
  } catch (error) {
    next(error);
  }
};
