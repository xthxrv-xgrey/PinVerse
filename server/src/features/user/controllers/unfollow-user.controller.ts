import type { Request, Response } from 'express';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { followService } from '../services/follow.service.js';

export const unfollowUser = async (req: Request, res: Response) => {
  const username = String(req.params.username).toLowerCase();
  const result = await followService.unfollow(username, req.user!._id.toString());
  sendResponse(res, 200, result, 'User unfollowed successfully');
};
