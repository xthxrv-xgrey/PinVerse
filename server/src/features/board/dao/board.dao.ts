import mongoose from 'mongoose';
import { PinModel } from '../../pin/models/pin.model.js';
import { BoardModel } from '../models/board.model.js';
import { BoardPinModel } from '../models/board-pin.model.js';
import type { CreateBoardInput, UpdateBoardInput } from '../schemas/board.schema.js';

type SaveStatus = 'saved' | 'already-saved' | 'board-not-found' | 'pin-not-found';
type RemoveStatus = 'removed' | 'not-saved' | 'board-not-found';

export const boardDao = {
  create: (data: CreateBoardInput & { userId: string }) => BoardModel.create(data),

  update: (boardId: string, userId: string, data: UpdateBoardInput) =>
    BoardModel.findOneAndUpdate(
      { _id: boardId, userId },
      { $set: data },
      { returnDocument: 'after', runValidators: true }
    ),

  deleteWithPins: async (boardId: string, userId: string): Promise<boolean> => {
    let deleted = false;

    await mongoose.connection.transaction(async (session) => {
      const board = await BoardModel.findOneAndDelete({ _id: boardId, userId }, { session });
      deleted = Boolean(board);
      if (board) await BoardPinModel.deleteMany({ boardId }, { session });
    });

    return deleted;
  },

  savePin: async (boardId: string, pinId: string, userId: string): Promise<SaveStatus> => {
    let status: SaveStatus = 'saved';

    await mongoose.connection.transaction(async (session) => {
      const board = await BoardModel.exists({ _id: boardId, userId }).session(session);
      if (!board) {
        status = 'board-not-found';
        return;
      }

      const pin = await PinModel.exists({ _id: pinId }).session(session);
      if (!pin) {
        status = 'pin-not-found';
        return;
      }

      const result = await BoardPinModel.updateOne(
        { boardId, pinId },
        { $setOnInsert: { userId } },
        { upsert: true, session }
      );

      if (result.upsertedCount === 1) {
        await BoardModel.updateOne({ _id: boardId }, { $inc: { pinCount: 1 } }, { session });
        status = 'saved';
      } else {
        status = 'already-saved';
      }
    });

    return status;
  },

  deletePin: async (boardId: string, pinId: string, userId: string): Promise<RemoveStatus> => {
    let status: RemoveStatus = 'removed';

    await mongoose.connection.transaction(async (session) => {
      const board = await BoardModel.exists({ _id: boardId, userId }).session(session);
      if (!board) {
        status = 'board-not-found';
        return;
      }

      const result = await BoardPinModel.deleteOne({ boardId, pinId }, { session });

      if (result.deletedCount === 1) {
        await BoardModel.updateOne({ _id: boardId }, { $inc: { pinCount: -1 } }, { session });
        status = 'removed';
      } else {
        status = 'not-saved';
      }
    });

    return status;
  },
};
