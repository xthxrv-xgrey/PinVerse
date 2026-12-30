import { Types } from 'mongoose';
import { sessionDao } from '#features/auth/dao/session.dao.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
} from './token.utils.js';
import { REFRESH_GRACE_MS, SESSION_TTL_DAYS } from '#constants/auth.js';

const newExpiry = () => new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

interface CreateSessionInput {
  userId: string;
  userAgent?: string;
  ipAddress?: string;
}

const issueTokens = (userId: string, sessionId: string) => ({
  accessToken: generateAccessToken(userId, sessionId),
  refreshToken: generateRefreshToken(userId, sessionId),
});

export const createSession = async (input: CreateSessionInput) => {
  const sessionId = new Types.ObjectId().toString();
  const tokens = issueTokens(input.userId, sessionId);

  const session = await sessionDao.create({
    ...input,
    _id: sessionId,
    refreshTokenHash: hashRefreshToken(tokens.refreshToken),
    expiresAt: newExpiry(),
  });

  return { session, ...tokens };
};

export const refreshSession = async (oldToken: string) => {
  // assumed to throw if invalid, and to return these two fields
  const { userId, sessionId } = verifyRefreshToken(oldToken);
  const oldHash = hashRefreshToken(oldToken);
  const tokens = issueTokens(userId, sessionId);
  const graceUntil = new Date(Date.now() + REFRESH_GRACE_MS);

  const session = await sessionDao.rotate(
    sessionId,
    oldHash,
    hashRefreshToken(tokens.refreshToken),
    newExpiry(),
    graceUntil
  );

  if (session) {
    return { session, ...tokens };
  }

  // Allow concurrent requests (e.g., two tabs) within the grace window without
  // deleting the session or overwriting the newest refresh token.
  const graceSession = await sessionDao.findWithinGrace(sessionId, oldHash);
  if (graceSession) {
    return {
      session: graceSession,
      accessToken: tokens.accessToken,
      refreshToken: null as string | null,
    };
  }

  await sessionDao.deleteById(sessionId); // expired or reused token outside grace window
  return null;
};
