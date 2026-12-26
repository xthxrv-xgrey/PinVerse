import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import type { Request, Response } from 'express';
import { pinService } from '../services/pin.service.js';

export const createPin = async (req: Request, res: Response) => {
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim();

  if (!req.file) throw new ApiError(400, 'Image is required');
  if (!title || title.length > 100) throw new ApiError(400, 'Title must be 1-100 characters');
  if (description.length > 500)
    throw new ApiError(400, 'Description must not exceed 500 characters');

  const pin = await pinService.create(
    req.user!._id.toString(),
    title,
    description,
    req.file.buffer
  );

  sendResponse(res, 201, { pin }, 'Pin created successfully');
};
