import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';
import { searchUsersQuerySchema } from '../schemas/user.schema.js';

export const searchUsers = async (req: Request, res: Response) => {
  const query = searchUsersQuerySchema.safeParse(req.query);
  if (!query.success) throw new ApiError(400, query.error.issues[0]?.message ?? 'Invalid query');

  const users = await userDao.searchByUsernamePrefix(query.data.q, 10);
  sendResponse(res, 200, { users }, 'Users fetched successfully');
};
