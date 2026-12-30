import { rateLimit, ipKeyGenerator, type ValueDeterminingMiddleware } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import type { Request, Response } from 'express';
import logger from '#config/logger.js';
import { RATE_LIMITS } from '#config/rateLimits.js';
import { redisClient, waitForInitialRedisConnect } from '#config/redis.js';

const sendRateLimitError = (_req: Request, res: Response) => {
  res.status(429).json({
    success: false,
    statusCode: 429,
    message: 'Too many requests. Please try again shortly.',
    errors: [],
  });
};

const ipKey = (req: Request): string => `ip:${ipKeyGenerator(req.ip ?? '')}`;

// Key by user ID when authenticated so users behind a shared IP do not block each other.
const userOrIpKey = (req: Request): string => {
  if (req.user) {
    return `user:${req.user._id.toString()}`;
  }
  return ipKey(req);
};

const createRedisStore = (prefix: string) => {
  const store = new RedisStore({
    prefix,
    sendCommand: async (...args: string[]) => {
      try {
        return await redisClient.sendCommand(args);
      } catch (error) {
        logger.error({ err: error, prefix }, 'Redis rate-limit store error');
        throw error;
      }
    },
  });

  // Defer script loading until the initial Redis connect attempt finishes so
  // importing routers before connectRedis() does not log "The client is closed".
  const originalInit = store.init.bind(store);
  store.init = async (options) => {
    await waitForInitialRedisConnect();
    if (!redisClient.isReady) {
      const deferredNoScript = () => {
        const p = Promise.reject(new Error('NOSCRIPT'));
        p.catch(() => {});
        return p;
      };
      const internal = store as unknown as {
        windowMs: number;
        incrementScriptSha: Promise<string>;
        getScriptSha: Promise<string>;
      };
      internal.windowMs = options.windowMs;
      internal.incrementScriptSha = deferredNoScript();
      internal.getScriptSha = deferredNoScript();
      return;
    }
    return originalInit(options);
  };

  return store;
};

const createLimiter = (
  config: { windowMs: number; limit: number | ValueDeterminingMiddleware<number>; prefix: string },
  keyGenerator: (req: Request) => string
) =>
  rateLimit({
    windowMs: config.windowMs,
    limit: config.limit,
    keyGenerator,
    store: createRedisStore(config.prefix),
    passOnStoreError: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: sendRateLimitError,
  });

const createOptionalAuthLimiter = (config: {
  windowMs: number;
  userLimit: number;
  guestLimit: number;
  prefix: string;
}) =>
  createLimiter(
    {
      windowMs: config.windowMs,
      limit: (req) => (req.user ? config.userLimit : config.guestLimit),
      prefix: config.prefix,
    },
    userOrIpKey
  );

// Auth limiters
export const authGoogleLimiter = createLimiter(RATE_LIMITS.authGoogle, ipKey);
export const authGoogleCallbackLimiter = createLimiter(RATE_LIMITS.authGoogleCallback, ipKey);
export const authRefreshLimiter = createLimiter(RATE_LIMITS.authRefresh, ipKey);
export const authLogoutLimiter = createLimiter(RATE_LIMITS.authLogout, userOrIpKey);
export const authLogoutAllLimiter = createLimiter(RATE_LIMITS.authLogoutAll, userOrIpKey);
export const authMeLimiter = createLimiter(RATE_LIMITS.authMe, userOrIpKey);

// User limiters
export const updateProfileLimiter = createLimiter(RATE_LIMITS.updateProfile, userOrIpKey);
export const updateAvatarLimiter = createLimiter(RATE_LIMITS.updateAvatar, userOrIpKey);
export const userProfileLimiter = createOptionalAuthLimiter(RATE_LIMITS.userProfile);
export const followUserLimiter = createLimiter(RATE_LIMITS.followUser, userOrIpKey);
export const userPinsLimiter = createLimiter(RATE_LIMITS.userPins, ipKey);
export const userBoardsLimiter = createLimiter(RATE_LIMITS.userBoards, ipKey);
export const searchUsersLimiter = createLimiter(RATE_LIMITS.searchUsers, ipKey);
export const userFollowersLimiter = createOptionalAuthLimiter(RATE_LIMITS.userFollowers);
export const userFollowingLimiter = createOptionalAuthLimiter(RATE_LIMITS.userFollowing);

// Pin limiters
export const feedLimiter = createOptionalAuthLimiter(RATE_LIMITS.feed);
export const searchPinsLimiter = createLimiter(RATE_LIMITS.searchPins, ipKey);
export const imageSearchLimiter = createLimiter(RATE_LIMITS.imageSearch, userOrIpKey);
export const generateTitleLimiter = createLimiter(RATE_LIMITS.generateTitle, userOrIpKey);
export const getPinLimiter = createOptionalAuthLimiter(RATE_LIMITS.getPin);
export const similarPinsLimiter = createLimiter(RATE_LIMITS.similarPins, ipKey);
export const createPinLimiter = createLimiter(RATE_LIMITS.createPin, userOrIpKey);
export const deletePinLimiter = createLimiter(RATE_LIMITS.deletePin, userOrIpKey);
export const likePinLimiter = createLimiter(RATE_LIMITS.likePin, userOrIpKey);
export const viewPinLimiter = createLimiter(RATE_LIMITS.viewPin, userOrIpKey);
export const listCommentsLimiter = createLimiter(RATE_LIMITS.listComments, ipKey);
export const createCommentLimiter = createLimiter(RATE_LIMITS.createComment, userOrIpKey);
export const deleteCommentLimiter = createLimiter(RATE_LIMITS.deleteComment, userOrIpKey);

// Board limiters
export const createBoardLimiter = createLimiter(RATE_LIMITS.createBoard, userOrIpKey);
export const myBoardsLimiter = createLimiter(RATE_LIMITS.myBoards, userOrIpKey);
export const boardReadLimiter = createOptionalAuthLimiter(RATE_LIMITS.boardRead);
export const updateBoardLimiter = createLimiter(RATE_LIMITS.updateBoard, userOrIpKey);
export const deleteBoardLimiter = createLimiter(RATE_LIMITS.deleteBoard, userOrIpKey);
export const boardPinsLimiter = createOptionalAuthLimiter(RATE_LIMITS.boardPins);
export const savePinInBoardLimiter = createLimiter(RATE_LIMITS.savePinInBoard, userOrIpKey);
export const deletePinInBoardLimiter = createLimiter(RATE_LIMITS.deletePinInBoard, userOrIpKey);

// Notification limiters
export const listNotificationsLimiter = createLimiter(RATE_LIMITS.listNotifications, userOrIpKey);
export const unreadNotificationsLimiter = createLimiter(
  RATE_LIMITS.unreadNotifications,
  userOrIpKey
);
export const markNotificationsReadLimiter = createLimiter(
  RATE_LIMITS.markNotificationsRead,
  userOrIpKey
);
export const markNotificationReadLimiter = createLimiter(
  RATE_LIMITS.markNotificationRead,
  userOrIpKey
);
