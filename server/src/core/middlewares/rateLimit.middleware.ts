import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import type { Request, Response } from 'express';

const sendRateLimitError = (_req: Request, res: Response) => {
  res.status(429).json({
    success: false,
    statusCode: 429,
    message: 'Too many requests. Please try again shortly.',
    errors: [],
  });
};

// Key by user ID when authenticated so users behind a shared IP do not block each other.
const userOrIpKey = (req: Request): string => {
  if (req.user) {
    return `user:${req.user._id.toString()}`;
  }
  return ipKeyGenerator(req.ip ?? '');
};

export const searchPinsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: sendRateLimitError,
});

export const imageSearchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  keyGenerator: userOrIpKey,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: sendRateLimitError,
});

export const generateTitleLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  keyGenerator: userOrIpKey,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: sendRateLimitError,
});
