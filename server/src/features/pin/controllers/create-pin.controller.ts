import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import type { Request, Response } from 'express';
import { pinService } from '../services/pin.service.js';
import { createPinBodySchema } from '../schemas/pin.schema.js';

export const createPin = async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError(400, 'Image is required');

  const body = createPinBodySchema.safeParse(req.body ?? {});
  if (!body.success) {
    throw new ApiError(400, body.error.issues[0]?.message ?? 'Invalid input');
  }

  const pin = await pinService.create(
    req.user!._id.toString(),
    body.data.title,
    req.file.buffer,
    req.file.mimetype
  );

  sendResponse(res, 201, { pin }, 'Pin created successfully');
};
