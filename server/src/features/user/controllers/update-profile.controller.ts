import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { assertTextAllowed } from '#core/services/moderation.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';
import { updateProfileSchema } from '../schemas/user.schema.js';

export const updateProfile = async (req: Request, res: Response) => {
  const body = updateProfileSchema.safeParse(req.body ?? {});
  if (!body.success) throw new ApiError(400, body.error.issues[0]?.message ?? 'Invalid input');

  const currentUser = req.user!;
  const changedFields: Record<string, string> = {};

  if (body.data.name !== undefined && body.data.name !== currentUser.name) {
    changedFields.name = body.data.name;
  }
  if (body.data.bio !== undefined && body.data.bio !== currentUser.bio) {
    changedFields.bio = body.data.bio;
  }
  if (body.data.username !== undefined && body.data.username !== currentUser.username) {
    changedFields.username = body.data.username;
  }

  await assertTextAllowed(changedFields);

  try {
    const user = await userDao.updateProfile(currentUser._id.toString(), body.data);
    if (!user) throw new ApiError(404, 'User not found');
    sendResponse(res, 200, { user }, 'Profile updated successfully');
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      throw new ApiError(409, 'Username is already taken');
    }
    throw error;
  }
};
