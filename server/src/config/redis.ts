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

redisClient.on('error', (error: unknown) => {
  logger.error({ err: error }, 'Redis client error');
});

redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

export const connectRedis = async (): Promise<void> => {
  if (redisClient.isOpen) return;

  try {
    await redisClient.connect();
  } catch (error) {
    logger.error({ err: error }, 'Initial Redis connection failed; rate limiting will fail open');
  }
};
