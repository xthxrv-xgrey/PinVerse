import dotenv from 'dotenv';
dotenv.config();

const requiredEnvFields = ['PORT', 'NODE_ENV', 'MONGODB_URI'] as const;

const missingFields = requiredEnvFields.filter((field) => !process.env[field]);

if (missingFields.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingFields.join(', ')}`);

  process.exit(1);
}

const port = Number(process.env.PORT);

if (Number.isNaN(port) || port <= 0) {
  console.error('❌ PORT must be a valid positive number.');
  process.exit(1);
}

const env = {
  PORT: port,

  NODE_ENV: process.env.NODE_ENV! as 'development' | 'production' | 'test',

  MONGODB_URI: process.env.MONGODB_URI!,
} as const;

export default env;
