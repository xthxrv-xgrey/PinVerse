import mongoose from 'mongoose';
import env from '#config/env.js';
import logger from '#config/logger.js';

const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info('Database connection successful');
  } catch (error) {
    logger.error({ err: error }, 'Database connection failed');
    process.exit(1);
  }
};

export default connectDatabase;
