import app from './app/app.js';
import connectDatabase from '#config/db.js';
import env from '#config/env.js';
import logger from '#config/logger.js';
import { connectRedis } from '#config/redis.js';
import { pinService } from '#features/pin/services/pin.service.js';

const startServer = async (): Promise<void> => {
  await connectDatabase();
  void connectRedis();
  void pinService.retryIncompleteEmbeddings();

  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'Server running');
  });
};

startServer();
