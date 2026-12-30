import { FollowModel } from '../models/follow.model.js';

export const followDao = {
  add: async (followerId: string, followingId: string) => {
    await FollowModel.updateOne(
      { followerId, followingId },
      { $setOnInsert: { followerId, followingId } },
      { upsert: true }
    );
  },

  remove: async (followerId: string, followingId: string) => {
    await FollowModel.deleteOne({ followerId, followingId });
  },

  countFollowers: (userId: string) => FollowModel.countDocuments({ followingId: userId }),

  countFollowing: (userId: string) => FollowModel.countDocuments({ followerId: userId }),

  exists: async (followerId: string, followingId: string) =>
    Boolean(await FollowModel.exists({ followerId, followingId })),
};
