import { Types } from 'mongoose';
import { sessionDao } from '#features/auth/dao/session.dao.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
} from './token.utils.js';
import { SESSION_TTL_DAYS } from '#constants/auth.js';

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
  const tokens = issueTokens(userId, sessionId);

  const session = await sessionDao.rotate(
    sessionId,
    hashRefreshToken(oldToken),
    hashRefreshToken(tokens.refreshToken),
    newExpiry()
  );

  if (!session) {
    await sessionDao.deleteById(sessionId); // expired or reused token
    return null;
  }

  return { session, ...tokens };
};
