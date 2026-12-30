import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config({ quiet: true });

const requiredEnvFields = [
  'PORT',
  'NODE_ENV',
  'MONGODB_URI',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_CALLBACK_URL',
  'ACCESS_TOKEN_SECRET',
  'ACCESS_TOKEN_EXPIRY',
  'REFRESH_TOKEN_SECRET',
  'REFRESH_TOKEN_EXPIRY',
  'CLIENT_URL',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'GEMINI_API_KEY',
  'REDIS_URL',
] as const;

const missingFields = requiredEnvFields.filter((field) => !process.env[field]);

if (missingFields.length > 0) {
  logger.error({ missingFields }, 'Missing required environment variables');

  process.exit(1);
}

const port = Number(process.env.PORT);

if (Number.isNaN(port) || port <= 0) {
  logger.error('PORT must be a valid positive number.');
  process.exit(1);
}

const env = {
  PORT: port,

  NODE_ENV: process.env.NODE_ENV! as 'development' | 'production' | 'test',

  MONGODB_URI: process.env.MONGODB_URI!,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID!,

  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET!,

  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL!,

  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET!,

  ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY!,

  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET!,

  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY!,

  CLIENT_URL: process.env.CLIENT_URL!,

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME!,

  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY!,

  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET!,

  GEMINI_API_KEY: process.env.GEMINI_API_KEY!,

  REDIS_URL: process.env.REDIS_URL!,
} as const;

export default env;
