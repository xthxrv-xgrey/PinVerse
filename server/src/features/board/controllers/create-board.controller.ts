import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { assertTextAllowed } from '#core/services/moderation.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { createBoardSchema } from '../schemas/board.schema.js';

export const createBoard = async (req: Request, res: Response) => {
  const result = createBoardSchema.safeParse(req.body ?? {});

  if (!result.success) {
    throw new ApiError(400, result.error.issues[0]?.message ?? 'Invalid input');
  }

  await assertTextAllowed({
    name: result.data.name,
    description: result.data.description,
  });

  try {
    const board = await boardDao.create({
      ...result.data,
      userId: req.user!._id.toString(),
    });
    sendResponse(res, 201, { board }, 'Board created successfully');
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      throw new ApiError(409, 'You already have a board with this name');
    }
    throw error;
  }
};
