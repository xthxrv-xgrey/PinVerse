import mongoose, { Types } from 'mongoose';
import { PinModel } from '../models/pin.model.js';
import { BoardModel } from '#features/board/models/board.model.js';
import { BoardPinModel } from '#features/board/models/board-pin.model.js';
import { UserModel } from '#features/user/models/user.model.js';
import { LikeModel } from '../models/like.model.js';
import { PinViewModel } from '../models/pin-view.model.js';
import { CommentModel } from '../models/comment.model.js';
import { NotificationModel } from '#features/notification/models/notification.model.js';

type NewPin = {
  userId: string;
  title: string;
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
};

const SEARCH_LIMIT = 20;
const VECTOR_CANDIDATES = 200;

const findByVector = (queryVector: number[], limit = SEARCH_LIMIT) =>
  PinModel.aggregate([
    {
      $vectorSearch: {
        index: 'pin_vector',
        path: 'embedding',
        queryVector,
        numCandidates: VECTOR_CANDIDATES,
        limit,
      },
    },
    {
      $project: {
        embedding: 0,
        publicId: 0,
      },
    },
  ]);

export const pinDao = {
  create: (data: NewPin) => PinModel.create(data),

  exists: async (id: string) => Boolean(await PinModel.exists({ _id: id })),

  findOwnerId: async (id: string): Promise<string | null> => {
    const pin = await PinModel.findById(id).select('userId').lean();
    return pin ? pin.userId.toString() : null;
  },

  findById: async (id: string) => {
    const pin = await PinModel.findById(id).lean();
    if (!pin) return null;

    const author = await UserModel.findById(pin.userId)
      .select('_id name username avatar')
      .lean();

    return {
      ...pin,
      author: author
        ? {
            _id: author._id,
            name: author.name,
            username: author.username,
            avatar: author.avatar,
          }
        : null,
    };
  },

  findFeed: (limit: number, cursor?: string, excludeIds?: string[]) => {
    const filter: Record<string, unknown> = {};
    if (cursor) filter._id = { $lt: cursor };
    if (excludeIds?.length) {
      filter._id = {
        ...(typeof filter._id === 'object' && filter._id ? filter._id : {}),
        $nin: excludeIds.map((id) => new Types.ObjectId(id)),
      };
    }

    return PinModel.find(filter)
      .sort({ _id: -1 })
      .limit(limit)
      .select('-embedding -publicId')
      .lean();
  },

  findByIds: (ids: string[]) =>
    PinModel.find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } })
      .select('-embedding -publicId')
      .lean(),

  findEmbeddingsByIds: (ids: string[]) =>
    PinModel.find({
      _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
      embeddingStatus: 'ready',
    })
      .select('_id embedding')
      .lean(),

  findSimilarForFeed: (seedId: string, queryVector: number[], limit: number) =>
    PinModel.aggregate([
      {
        $vectorSearch: {
          index: 'pin_vector',
          path: 'embedding',
          queryVector,
          numCandidates: VECTOR_CANDIDATES,
          limit: limit + 1,
        },
      },
      {
        $match: {
          _id: { $ne: new Types.ObjectId(seedId) },
        },
      },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          userId: 1,
        },
      },
    ]),

  findEmbedding: (id: string) => PinModel.findById(id).select('+embedding').lean(),

  findSimilar: (id: string, queryVector: number[], limit: number) =>
    PinModel.aggregate([
      {
        $vectorSearch: {
          index: 'pin_vector',
          path: 'embedding',
          queryVector,
          numCandidates: VECTOR_CANDIDATES,
          limit: limit + 1,
        },
      },
      {
        $match: {
          _id: { $ne: new Types.ObjectId(id) },
        },
      },
      { $limit: limit },
      {
        $project: {
          embedding: 0,
          publicId: 0,
        },
      },
    ]),

  findByUser: async (userId: string, limit: number, cursor?: string) => {
    const items = await PinModel.find({ userId, ...(cursor ? { _id: { $lt: cursor } } : {}) })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .select('-publicId')
      .lean();

    const pins = items.slice(0, limit);
    const nextCursor = items.length > limit ? pins.at(-1)!._id.toString() : null;

    return { pins, nextCursor };
  },

  setEmbedding: (id: string, embedding: number[]) =>
    PinModel.updateOne(
      { _id: id },
      { $set: { embedding, embeddingStatus: 'ready' }, $inc: { embeddingAttempts: 1 } }
    ),

  setEmbeddingFailed: (id: string) =>
    PinModel.updateOne(
      { _id: id },
      { $set: { embeddingStatus: 'failed' }, $inc: { embeddingAttempts: 1 } }
    ),

  findRetryableEmbeddings: (staleBefore: Date, maxAttempts: number) =>
    PinModel.find({
      $and: [
        {
          $or: [
            { embeddingStatus: 'failed' },
            { embeddingStatus: 'pending', updatedAt: { $lt: staleBefore } },
          ],
        },
        {
          $or: [
            { embeddingAttempts: { $lt: maxAttempts } },
            { embeddingAttempts: { $exists: false } },
          ],
        },
      ],
    })
      .select('_id publicId title')
      .lean(),

  search: (queryVector: number[]) => findByVector(queryVector),

  searchByImage: (imageVector: number[]) => findByVector(imageVector),

  deleteOwned: (id: string, userId: string) =>
    mongoose.connection.transaction(async (session) => {
      const pin = await PinModel.findOneAndDelete({ _id: id, userId }, { session }).select(
        '+publicId'
      );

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

      await LikeModel.deleteMany({ pinId: id }, { session });
      await PinViewModel.deleteMany({ pinId: id }, { session });
      await CommentModel.deleteMany({ pinId: id }, { session });
      await NotificationModel.deleteMany({ pinId: id }, { session });

      return pin;
    }),
};
