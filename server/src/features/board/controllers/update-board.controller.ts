import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { boardDao } from '../dao/board.dao.js';
import { objectIdSchema, updateBoardSchema } from '../schemas/board.schema.js';

export const updateBoard = async (req: Request, res: Response) => {
  const boardId = objectIdSchema.safeParse(req.params.boardId);
  if (!boardId.success) throw new ApiError(400, 'Invalid board id');

  const body = updateBoardSchema.safeParse(req.body ?? {});
  if (!body.success) {
    throw new ApiError(400, body.error.issues[0]?.message ?? 'Invalid input');
  }

  try {
    const board = await boardDao.update(boardId.data, req.user!._id.toString(), body.data);
    if (!board) throw new ApiError(404, 'Board not found');

    sendResponse(res, 200, { board }, 'Board updated successfully');
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      throw new ApiError(409, 'You already have a board with this name');
    }
    throw error;
  }
};
