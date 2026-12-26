import type { Request, Response } from 'express';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const getFeed = async (req: Request, res: Response) => {
  const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;

  sendResponse(res, 200, await pinService.feed(cursor), 'Feed fetched successfully');
};
