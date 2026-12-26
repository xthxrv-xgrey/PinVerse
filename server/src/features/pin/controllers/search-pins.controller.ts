import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const searchPins = async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q || q.length > 200) throw new ApiError(400, 'Query must be 1-200 characters');

  const pins = await pinService.search(q);
  sendResponse(res, 200, { pins });
};
