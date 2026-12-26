import ApiError from '#core/errors/ApiError.js';
import { refreshSession } from '../utils/session.util.js';
import { verifyRefreshToken } from '../utils/token.utils.js';

interface RefreshInput {
  refreshToken: string;
}

export const refreshService = async ({ refreshToken }: RefreshInput) => {
  try {
    verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  const result = await refreshSession(refreshToken);

  if (!result) {
    throw new ApiError(401, 'Session expired or invalid.');
  }

  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  };
};
