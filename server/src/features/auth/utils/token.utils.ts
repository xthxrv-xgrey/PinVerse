import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import env from '#config/env.js';
import type { StringValue } from 'ms';

import type {
  AccessTokenPayload,
  RefreshTokenPayload,
} from '#features/auth/types/token-payload.types.js';

// ============================================================================
// Configuration
// ============================================================================

const JWT_ALGORITHM: jwt.Algorithm = 'HS256';

// ============================================================================
// Access Token
// ============================================================================

/**
 * Generates a signed access token.
 */
export const generateAccessToken = (userId: string, sessionId: string): string => {
  const payload: AccessTokenPayload = {
    userId,
    sessionId,
    type: 'access',
  };

  const options: SignOptions = {
    expiresIn: env.ACCESS_TOKEN_EXPIRY as StringValue,
    algorithm: JWT_ALGORITHM,
  };

  return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, options);
};

/**
 * Verifies and decodes an access token.
 */
export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.userId !== 'string' ||
    typeof decoded.sessionId !== 'string' ||
    decoded.type !== 'access'
  ) {
    throw new Error('Invalid access token payload');
  }

  return {
    userId: decoded.userId,
    sessionId: decoded.sessionId,
    type: 'access',
  };
};

// ============================================================================
// Refresh Token
// ============================================================================

/**
 * Generates a signed refresh token.
 */
export const generateRefreshToken = (userId: string, sessionId: string): string => {
  const payload: RefreshTokenPayload = {
    userId,
    sessionId,
    type: 'refresh',
    jti: randomUUID(),
  };

  const options: SignOptions = {
    expiresIn: env.REFRESH_TOKEN_EXPIRY as StringValue,
    algorithm: JWT_ALGORITHM,
  };

  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, options);
};

/**
 * Verifies and decodes a refresh token.
 */
export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, env.REFRESH_TOKEN_SECRET, {
    algorithms: [JWT_ALGORITHM],
  });

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.userId !== 'string' ||
    typeof decoded.sessionId !== 'string' ||
    decoded.type !== 'refresh'
  ) {
    throw new Error('Invalid refresh token payload');
  }

  return {
    userId: decoded.userId,
    sessionId: decoded.sessionId,
    type: 'refresh',
  };
};

// ============================================================================
// Token Utilities
// ============================================================================

/**
 * Hashes a refresh token using SHA-256.
 *
 * Store this hash in the database instead of storing the raw refresh token.
 */
export const hashRefreshToken = (refreshToken: string): string => {
  return createHash('sha256').update(refreshToken).digest('hex');
};

/**
 * Compares a refresh token against its stored hash.
 *
 * Uses constant-time comparison to reduce timing-based attacks.
 */
export const compareRefreshToken = (refreshToken: string, storedHash: string): boolean => {
  const calculatedHash = hashRefreshToken(refreshToken);

  // SHA-256 hex digest is always 64 characters.
  if (!/^[a-f0-9]{64}$/i.test(storedHash)) {
    return false;
  }

  return timingSafeEqual(Buffer.from(calculatedHash, 'hex'), Buffer.from(storedHash, 'hex'));
};
