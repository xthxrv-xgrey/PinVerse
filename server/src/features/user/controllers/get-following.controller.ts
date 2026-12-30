import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { followService } from '../services/follow.service.js';
import { followListQuerySchema } from '../schemas/user.schema.js';

export const getFollowing = async (req: Request, res: Response) => {
  const query = followListQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, query.error.issues[0]?.message ?? 'Invalid cursor');

  const username = String(req.params.username).toLowerCase();
  const result = await followService.listFollowing(
    username,
    req.user?._id.toString(),
    query.data.cursor
  );
  sendResponse(res, 200, result, 'Following fetched successfully');
};
