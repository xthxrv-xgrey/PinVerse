import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { pinService } from '../services/pin.service.js';
import { pinIdParamsSchema } from '../schemas/pin.schema.js';

export const likePin = async (req: Request, res: Response) => {
  const params = pinIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  const result = await pinService.like(params.data.id, req.user!._id.toString());
  sendResponse(res, 200, result, 'Pin liked successfully');
};
