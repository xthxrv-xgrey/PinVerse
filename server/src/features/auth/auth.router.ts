import { randomUUID } from 'node:crypto';
import { Router, type CookieOptions, type RequestHandler } from 'express';

import env from '#config/env.js';
import ApiError from '#core/errors/ApiError.js';
import asyncHandler from '#core/utils/asyncHandler.js';
import { authMiddleware } from '#core/middlewares/auth.middleware.js';
import { checkOrigin } from '#core/middlewares/checkOrigin.js';
import { googleProfileMiddleware } from '#core/middlewares/google-profile.middleware.js';
import passport from '#features/auth/config/passport.config.js';

// Controllers
import { googleAuthController } from './controllers/google-auth.controller.js';
import { refreshController } from './controllers/refresh.controller.js';
import { logoutController } from './controllers/logout.controller.js';
import { logoutAllController } from './controllers/logout-all.controller.js';
import { meController } from './controllers/me.controller.js';

const router = Router();

const oauthStateCookie: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/api/v1/auth',
};

// Creates a random state, stores it in a cookie and redirects to Google
const startGoogleAuth: RequestHandler = (req, res, next) => {
  const state = randomUUID();
  res.cookie('oauthState', state, { ...oauthStateCookie, maxAge: 10 * 60 * 1000 });

  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account',
    session: false,
    state,
  })(req, res, next);
};

// Rejects the callback if the state doesn't match the cookie
const verifyOAuthState: RequestHandler = (req, res, next) => {
  const expected = req.cookies?.oauthState;
  res.clearCookie('oauthState', oauthStateCookie);

  if (!expected || req.query.state !== expected) {
    throw new ApiError(403, 'Invalid OAuth state');
  }
  next();
};

/**
 * @method GET
 * @route /api/v1/auth/google
 * @desc Initiates Google OAuth
 * @access Public
 */
router.get('/google', startGoogleAuth);

/**
 * @method GET
 * @route /api/v1/auth/google/callback
 * @desc Handles Google OAuth callback
 * @access Public
 */
router.get(
  '/google/callback',
  verifyOAuthState,
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${env.CLIENT_URL}/login`,
  }),
  googleProfileMiddleware,
  asyncHandler(googleAuthController)
);

/**
 * @method POST
 * @route /api/v1/auth/refresh
 * @desc Refreshes the access token
 * @access Public
 */
router.post('/refresh', checkOrigin, asyncHandler(refreshController));

/**
 * @method POST
 * @route /api/v1/auth/logout
 * @desc Log out the user from current device
 * @access Private
 */
router.post('/logout', checkOrigin, authMiddleware, asyncHandler(logoutController));

/**
 * @route   POST /api/v1/auth/logout-all
 * @desc    Log out the user from all devices
 * @access  Private
 *
 * Flow:
 * Authenticate user → delete all sessions → clear refresh token
 */
router.post('/logout-all', checkOrigin, authMiddleware, asyncHandler(logoutAllController));

/**
 * @method GET
 * @route /api/v1/auth/me
 * @desc Get the currently authenticated user's profile
 * @access Private
 */
router.get('/me', authMiddleware, meController);

export default router;
