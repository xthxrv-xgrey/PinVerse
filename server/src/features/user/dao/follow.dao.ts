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

  findFollowedIds: async (followerId: string, targetIds: string[]): Promise<Set<string>> => {
    if (targetIds.length === 0) return new Set();
    const docs = await FollowModel.find({
      followerId,
      followingId: { $in: targetIds },
    })
      .select('followingId')
      .lean();
    return new Set(docs.map((doc) => doc.followingId.toString()));
  },

  findFollowerEdges: (userId: string, limit: number, cursor?: string) =>
    FollowModel.find({
      followingId: userId,
      ...(cursor ? { _id: { $lt: cursor } } : {}),
    })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .select('_id followerId')
      .lean(),

  findFollowingEdges: (userId: string, limit: number, cursor?: string) =>
    FollowModel.find({
      followerId: userId,
      ...(cursor ? { _id: { $lt: cursor } } : {}),
    })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .select('_id followingId')
      .lean(),
};
