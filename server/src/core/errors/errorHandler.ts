import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import ApiError from './ApiError.js';

const isBadJsonError = (error: unknown): boolean => {
  return (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400 &&
    'body' in error
  );
};

const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ApiError) {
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

  console.error(error);

  return res.status(500).json({
    success: false,
    statusCode: 500,
    message: 'Internal Server Error',
  });
};

export default errorHandler;
