import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const searchPinsByImage = async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Image is required');
  }

  const pins = await pinService.searchByImage(req.file.buffer, req.file.mimetype);

  sendResponse(res, 200, { pins });
};
