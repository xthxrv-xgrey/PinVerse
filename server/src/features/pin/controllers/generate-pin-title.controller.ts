import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const generatePinTitle = async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Image is required');
  }

  const title = await pinService.generateTitle(req.file.buffer, req.file.mimetype);

  sendResponse(res, 200, { title });
};
