import { LikeModel } from '../models/like.model.js';

export const likeDao = {
  add: async (userId: string, pinId: string) => {
    await LikeModel.updateOne(
      { userId, pinId },
      { $setOnInsert: { userId, pinId } },
      { upsert: true }
    );
  },

  remove: async (userId: string, pinId: string) => {
    await LikeModel.deleteOne({ userId, pinId });
  },

  countByPin: (pinId: string) => LikeModel.countDocuments({ pinId }),

  exists: async (userId: string, pinId: string) => Boolean(await LikeModel.exists({ userId, pinId })),
};
