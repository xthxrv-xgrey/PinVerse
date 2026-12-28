import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { searchPinsQuerySchema } from '../schemas/pin.schema.js';

export const searchPins = async (req: Request, res: Response) => {
  const query = searchPinsQuerySchema.safeParse(req.query);
  if (!query.success) {
    throw new ApiError(400, query.error.issues[0]?.message ?? 'Query must be 1-200 characters');
  }

  const pins = await pinService.search(query.data.q);
  sendResponse(res, 200, { pins });
};
