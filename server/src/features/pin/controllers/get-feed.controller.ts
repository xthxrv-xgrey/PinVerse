import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { feedService } from '../services/feed.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { feedQuerySchema } from '../schemas/pin.schema.js';

export const getFeed = async (req: Request, res: Response) => {
  const query = feedQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, query.error.issues[0]?.message ?? 'Invalid cursor');

  sendResponse(
    res,
    200,
    await feedService.getFeed(query.data.cursor, req.user?._id.toString()),
    'Feed fetched successfully'
  );
};
