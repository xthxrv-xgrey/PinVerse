import ApiResponse from '#core/response/ApiResponse.js';
import type { Response } from 'express';

export const sendResponse = <T>(res: Response, status: number, data: T, message?: string) =>
  res.status(status).json(new ApiResponse(status, data, message));
