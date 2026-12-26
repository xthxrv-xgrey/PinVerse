import ApiResponse from '#core/response/ApiResponse.js';
import type { Response } from 'express';

export const sendResponse = (res: Response, status: number, data: any, message?: string) =>
  res.status(status).json(new ApiResponse(status, data, message));
