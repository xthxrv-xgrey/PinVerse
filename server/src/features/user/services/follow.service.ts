import ApiError from '#core/errors/ApiError.js';
import { notificationService } from '#features/notification/services/notification.service.js';
import { userDao } from '../dao/user.dao.js';
import { followDao } from '../dao/follow.dao.js';

export const followService = {
  async follow(targetUsername: string, followerId: string) {
    const target = await userDao.findPublicProfile(targetUsername.toLowerCase());
    if (!target) throw new ApiError(404, 'User not found');

    const followingId = target._id.toString();
    if (followingId === followerId) {
      throw new ApiError(400, 'You cannot follow yourself');
    }

    await followDao.add(followerId, followingId);
    await notificationService.notifyFollow(followingId, followerId);

    const [followerCount, followingCount] = await Promise.all([
      followDao.countFollowers(followingId),
      followDao.countFollowing(followingId),
    ]);

    return { followerCount, followingCount, followedByMe: true };
  },

  async unfollow(targetUsername: string, followerId: string) {
    const target = await userDao.findPublicProfile(targetUsername.toLowerCase());
    if (!target) throw new ApiError(404, 'User not found');

    const followingId = target._id.toString();
    await followDao.remove(followerId, followingId);
    await notificationService.removeFollowNotification(followingId, followerId);

    const [followerCount, followingCount] = await Promise.all([
      followDao.countFollowers(followingId),
      followDao.countFollowing(followingId),
    ]);

    return { followerCount, followingCount, followedByMe: false };
  },

  async getStats(targetUserId: string, viewerId?: string) {
    const [followerCount, followingCount, followedByMe] = await Promise.all([
      followDao.countFollowers(targetUserId),
      followDao.countFollowing(targetUserId),
      viewerId && viewerId !== targetUserId
        ? followDao.exists(viewerId, targetUserId)
        : Promise.resolve(false),
    ]);

    return { followerCount, followingCount, followedByMe };
  },
};
