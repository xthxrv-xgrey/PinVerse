import type { NextFunction, Request, Response } from 'express';
import { authMiddleware } from './auth.middleware.js';

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  // no token: continue as a guest
  if (!req.headers.authorization) return next();
  // bad or expired token: still 401, so the client can refresh
  return authMiddleware(req, res, next);
};
