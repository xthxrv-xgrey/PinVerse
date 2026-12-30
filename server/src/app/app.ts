import express, { type Request, type Response, type NextFunction } from 'express';

// Logger
import { httpLogger } from '#core/middlewares/httpLogger.middleware.js';

// Middleware
import cookieParser from 'cookie-parser';
import cors from 'cors';

// Config
import passport from '#features/auth/config/passport.config.js';
import env from '#config/env.js';

// Core
import ApiError from '#core/errors/ApiError.js';
import errorHandler from '#core/errors/errorHandler.js';

// Routes
import authRouter from '#features/auth/auth.router.js';
import userRouter from '#features/user/user.router.js';
import pinRouter from '#features/pin/pin.router.js';
import boardRouter from '#features/board/board.router.js';
import notificationRouter from '#features/notification/notification.router.js';

// Initialize Express app
const app = express();

// Trust 3 proxies: Cloudflare + Render internal (and Vercel on site requests).
// Chain: site = real, vercel, cloudflare, render-internal; direct = fake, real, cloudflare, render-internal.
// Prevents X-Forwarded-For spoofing on direct Render calls (pinverse.in sees Vercel's IP until api.pinverse.in).
app.set('trust proxy', 3);

// Global middleware
app.use(httpLogger);
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Authentication middleware
app.use(passport.initialize());

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    ok: true,
    message: 'Server is running',
  });
});

// API routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/pins', pinRouter);
app.use('/api/v1/boards', boardRouter);
app.use('/api/v1/notifications', notificationRouter);

// Handle undefined routes (404)
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Route not found'));
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
