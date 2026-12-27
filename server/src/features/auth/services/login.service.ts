import { createSession } from '../utils/session.util.js';

interface LoginInput {
  userId: string;
  userAgent: string;
  ipAddress: string;
}

export const loginService = async ({ userId, userAgent, ipAddress }: LoginInput) => {
  const { refreshToken } = await createSession({
    userId,
    userAgent,
    ipAddress,
  });

  return {
    refreshToken,
  };
};
