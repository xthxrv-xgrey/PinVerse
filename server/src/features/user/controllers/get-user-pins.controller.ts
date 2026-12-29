import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { paginationSchema } from '#core/schemas/pagination.schema.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { pinDao } from '../../pin/dao/pin.dao.js';
import { userDao } from '../dao/user.dao.js';

export const getUserPins = async (req: Request, res: Response) => {
  const query = paginationSchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, 'Invalid cursor or limit');

  const user = await userDao.findPublicProfile(String(req.params.username).toLowerCase());
  if (!user) throw new ApiError(404, 'User not found');

  const result = await pinDao.findByUser(user._id.toString(), query.data.limit, query.data.cursor);
  sendResponse(res, 200, result, 'User pins fetched successfully');
};
