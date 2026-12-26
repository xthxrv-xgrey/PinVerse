import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import type { Request, Response } from 'express';
import { pinService } from '../services/pin.service.js';

export const createPin = async (req: Request, res: Response) => {
  const title = String(req.body?.title ?? '').trim();

  if (!req.file) throw new ApiError(400, 'Image is required');
  if (title.length > 100) throw new ApiError(400, 'Title must be less then 100 characters');

  const pin = await pinService.create(req.user!._id.toString(), title, req.file.buffer);

  sendResponse(res, 201, { pin }, 'Pin created successfully');
};
