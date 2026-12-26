import { PinModel } from '../models/pin.model.js';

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

  deleteOwned: (id: string, userId: string) => PinModel.findOneAndDelete({ _id: id, userId }),
};
