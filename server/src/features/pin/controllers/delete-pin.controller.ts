import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { pinIdParamsSchema } from '../schemas/pin.schema.js';

export const deletePin = async (req: Request, res: Response) => {
  const params = pinIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  await pinService.remove(params.data.id, req.user!._id.toString());

  sendResponse(res, 200, null, 'Pin deleted successfully');
};
