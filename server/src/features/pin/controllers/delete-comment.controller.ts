import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { commentService } from '../services/comment.service.js';
import { commentIdParamsSchema } from '../schemas/pin.schema.js';

export const deleteComment = async (req: Request, res: Response) => {
  const params = commentIdParamsSchema.safeParse(req.params);
  if (!params.success) throw new ApiError(400, params.error.issues[0]?.message ?? 'Invalid id');

  await commentService.remove(
    params.data.id,
    params.data.commentId,
    req.user!._id.toString()
  );
  sendResponse(res, 200, null, 'Comment deleted successfully');
};
