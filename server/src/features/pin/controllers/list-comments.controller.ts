import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { commentService } from '../services/comment.service.js';
import { commentListQuerySchema, pinIdParamsSchema } from '../schemas/pin.schema.js';

export const listComments = async (req: Request, res: Response) => {
  const params = pinIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  const query = commentListQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, query.error.issues[0]?.message ?? 'Invalid cursor');

  const result = await commentService.list(params.data.id, query.data.cursor);
  sendResponse(res, 200, result, 'Comments fetched successfully');
};
