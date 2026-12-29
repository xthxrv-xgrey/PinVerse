import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import logger from '#config/logger.js';
import ApiError from './ApiError.js';

const isBadJsonError = (error: unknown): boolean => {
  return (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400 &&
    'body' in error
  );
};

const errorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  const reqLogger = req.log ?? logger;

  if (error instanceof ApiError) {
    if (error.statusCode >= 500) {
      reqLogger.error({ err: error }, error.message);
    }

    return res.status(error.statusCode).json({
      success: false,
      statusCode: error.statusCode,
      message: error.message,
      errors: error.errors,
    });
  }

  if (error instanceof multer.MulterError) {
    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'File too large. Maximum size is 10 MB.'
        : error.message;

    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      errors: [],
    });
  }

  if (isBadJsonError(error)) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: 'Invalid JSON payload',
      errors: [],
    });
  }

  reqLogger.error({ err: error }, 'Unhandled server error');

  return res.status(500).json({
    success: false,
    statusCode: 500,
    message: 'Internal Server Error',
  });
};

export default errorHandler;
