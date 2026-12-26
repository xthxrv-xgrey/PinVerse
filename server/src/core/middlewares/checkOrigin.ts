import type { RequestHandler } from 'express';
import env from '#config/env.js';

export const checkOrigin: RequestHandler = (req, res, next) => {
  if (req.get('origin') !== env.CLIENT_URL) {
    res.status(403).json({ success: false, message: 'Origin not allowed' });
    return;
  }
  next();
};
