import dotenv from 'dotenv';
import pino, { type LoggerOptions } from 'pino';

dotenv.config({ quiet: true });

const isDev = process.env.NODE_ENV === 'development';

// Redact headers, tokens, API keys, and secrets from structured logs.
export const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["set-cookie"]',
  'req.headers["x-api-key"]',
  'req.headers["x-access-token"]',
  'req.headers["x-refresh-token"]',
  'res.headers["set-cookie"]',
  'authorization',
  'Authorization',
  'cookie',
  'Cookie',
  '["set-cookie"]',
  'token',
  'accessToken',
  'refreshToken',
  'apiKey',
  'api_key',
  'secret',
  'password',
  'clientSecret',
  'GEMINI_API_KEY',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'GOOGLE_CLIENT_SECRET',
  'ACCESS_TOKEN_SECRET',
  'REFRESH_TOKEN_SECRET',
  '*.authorization',
  '*.Authorization',
  '*.cookie',
  '*.Cookie',
  '*["set-cookie"]',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
  '*.apiKey',
  '*.api_key',
  '*.secret',
  '*.password',
  '*.clientSecret',
  '*.*.authorization',
  '*.*.Authorization',
  '*.*.cookie',
  '*.*.Cookie',
  '*.*["set-cookie"]',
  '*.*.token',
  '*.*.accessToken',
  '*.*.refreshToken',
  '*.*.apiKey',
  '*.*.api_key',
  '*.*.secret',
  '*.*.password',
  '*.*.clientSecret',
];

const options: LoggerOptions = {
  level: process.env.LOG_LEVEL ?? (isDev ? 'debug' : 'info'),
  redact: {
    paths: REDACT_PATHS,
    censor: '[REDACTED]',
  },
};

if (isDev) {
  options.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  };
}

const logger = pino(options);

export default logger;
