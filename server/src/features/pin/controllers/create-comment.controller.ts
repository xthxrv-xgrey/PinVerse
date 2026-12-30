import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { commentService } from '../services/comment.service.js';
import { createCommentBodySchema, pinIdParamsSchema } from '../schemas/pin.schema.js';

export const createComment = async (req: Request, res: Response) => {
  const params = pinIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  const body = createCommentBodySchema.safeParse(req.body);
  if (!body.success) throw new ApiError(400, body.error.issues[0]?.message ?? 'Invalid comment');

  const comment = await commentService.create(
    params.data.id,
    req.user!._id.toString(),
    body.data.text
  );
  sendResponse(res, 201, { comment }, 'Comment created successfully');
};
