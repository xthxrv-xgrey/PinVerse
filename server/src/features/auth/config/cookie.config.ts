import type { CookieOptions } from 'express';

import env from '#config/env.js';
import { SESSION_TTL_DAYS } from '#constants/auth.js';

const isProduction = env.NODE_ENV === 'production';

const baseCookie: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
};

export const accessTokenCookie: CookieOptions = {
  ...baseCookie,
  maxAge: 15 * 60 * 1000,
};

export const refreshTokenCookie: CookieOptions = {
  ...baseCookie,
  path: '/api/v1/auth',
  maxAge: SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
};
