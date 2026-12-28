import mongoose, { Types } from 'mongoose';
import { PinModel } from '../models/pin.model.js';
import { BoardModel } from '#features/board/models/board.model.js';
import { BoardPinModel } from '#features/board/models/board-pin.model.js';

type NewPin = {
  userId: string;
  title: string;
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
};

const SEARCH_LIMIT = 20;

export const pinDao = {
  create: (data: NewPin) => PinModel.create(data),

  findById: (id: string) => PinModel.findById(id).lean(),

  findFeed: (limit: number, cursor?: string) =>
    PinModel.find(cursor ? { _id: { $lt: cursor } } : {})
      .sort({ _id: -1 })
      .limit(limit)
      .lean(),

  findEmbedding: (id: string) => PinModel.findById(id).select('+embedding').lean(),

  findSimilar: (id: string, queryVector: number[], limit: number) =>
    PinModel.aggregate([
      {
        $vectorSearch: {
          index: 'pin_vector',
          path: 'embedding',
          queryVector,
          numCandidates: 200,
          limit: limit + 1, // the pin itself will be among the results
        },
      },
      { $match: { _id: { $ne: new Types.ObjectId(id) } } },
      { $limit: limit },
      { $project: { embedding: 0 } },
    ]),

  setEmbedding: (id: string, embedding: number[]) =>
    PinModel.updateOne({ _id: id }, { embedding, embeddingStatus: 'ready' }),

  setEmbeddingFailed: (id: string) =>
    PinModel.updateOne({ _id: id }, { embeddingStatus: 'failed' }),

  search: (queryVector: number[]) =>
    PinModel.aggregate([
      {
        $vectorSearch: {
          index: 'pin_vector',
          path: 'embedding',
          queryVector,
          numCandidates: 200,
          limit: SEARCH_LIMIT,
        },
      },
      // select: false doesn't apply to aggregate, so hide it here
      { $project: { embedding: 0 } },
    ]),

  deleteOwned: (id: string, userId: string) =>
    mongoose.connection.transaction(async (session) => {
      const pin = await PinModel.findOneAndDelete({ _id: id, userId }, { session });
      if (!pin) return null;

      const boardPins = await BoardPinModel.find({ pinId: id }, { boardId: 1 }, { session }).lean();

      if (boardPins.length > 0) {
        const boardIds = boardPins.map((bp) => bp.boardId);
        await BoardModel.updateMany(
          { _id: { $in: boardIds }, pinCount: { $gt: 0 } },
          { $inc: { pinCount: -1 } },
          { session }
        );
        await BoardPinModel.deleteMany({ pinId: id }, { session });
      }

      return pin;
    }),
};
