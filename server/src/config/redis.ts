import { createClient } from 'redis';
import env from '#config/env.js';
import logger from '#config/logger.js';

export const redisClient = createClient({
  url: env.REDIS_URL,
  disableOfflineQueue: true,
  socket: {
    connectTimeout: 2000,
    reconnectStrategy: (retries) => Math.min(retries * 500, 5000),
  },
});

let resolveInitialConnect: (() => void) | null = null;
const initialConnectPromise = new Promise<void>((resolve) => {
  resolveInitialConnect = resolve;
});

const markInitialConnectDone = () => {
  resolveInitialConnect?.();
  resolveInitialConnect = null;
};

redisClient.on('error', (error: unknown) => {
  logger.error({ err: error }, 'Redis client error');
  markInitialConnectDone();
});

redisClient.on('ready', () => {
  markInitialConnectDone();
});

redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

export const waitForInitialRedisConnect = (timeoutMs = 2500): Promise<void> => {
  if (redisClient.isReady) return Promise.resolve();
  return Promise.race([
    initialConnectPromise,
    new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, timeoutMs);
      timer.unref();
    }),
  ]);
};

export const connectRedis = async (): Promise<void> => {
  if (redisClient.isOpen) {
    markInitialConnectDone();
    return;
  }

  try {
    await redisClient.connect();
  } catch (error) {
    logger.error({ err: error }, 'Initial Redis connection failed; rate limiting will fail open');
  } finally {
    markInitialConnectDone();
  }
};
