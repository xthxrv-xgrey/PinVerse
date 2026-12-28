import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import ApiResponse from '#core/response/ApiResponse.js';
import { pinService } from '../services/pin.service.js';
import { pinIdParamsSchema } from '../schemas/pin.schema.js';

export const similarPins = async (req: Request, res: Response) => {
  const params = pinIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  const pins = await pinService.similar(params.data.id);
  res.status(200).json(new ApiResponse(200, { pins }));
};
