import ApiError from '#core/errors/ApiError.js';
import { notificationService } from '#features/notification/services/notification.service.js';
import { userDao } from '../dao/user.dao.js';
import { followDao } from '../dao/follow.dao.js';

const LIST_PAGE_SIZE = 20;

const buildFollowListPage = async (
  targetIds: string[],
  hasMore: boolean,
  nextCursor: string | null,
  viewerId?: string
) => {
  const [userDocs, followedSet] = await Promise.all([
    userDao.findSummariesByIds(targetIds),
    viewerId ? followDao.findFollowedIds(viewerId, targetIds) : Promise.resolve(new Set<string>()),
  ]);

  const userMap = new Map(userDocs.map((u) => [u._id.toString(), u]));
  const users = targetIds
    .map((id) => {
      const u = userMap.get(id);
      if (!u) return null;
      return {
        name: u.name,
        username: u.username,
        avatar: u.avatar,
        followedByMe: viewerId ? followedSet.has(id) : false,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return { users, nextCursor: hasMore ? nextCursor : null };
};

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

  async listFollowers(targetUsername: string, viewerId?: string, cursor?: string) {
    const target = await userDao.findPublicProfile(targetUsername.toLowerCase());
    if (!target) throw new ApiError(404, 'User not found');

    const targetId = target._id.toString();
    const isOwner = Boolean(viewerId) && String(viewerId) === targetId;
    if (Boolean(target.followListsPrivate) && !isOwner) {
      throw new ApiError(403, 'This list is private');
    }

    const edges = await followDao.findFollowerEdges(targetId, LIST_PAGE_SIZE, cursor);
    const page = edges.slice(0, LIST_PAGE_SIZE);
    const hasMore = edges.length > LIST_PAGE_SIZE;
    const nextCursor = hasMore ? page.at(-1)!._id.toString() : null;
    const followerIds = page.map((e) => e.followerId.toString());

    return buildFollowListPage(followerIds, hasMore, nextCursor, viewerId ? String(viewerId) : undefined);
  },

  async listFollowing(targetUsername: string, viewerId?: string, cursor?: string) {
    const target = await userDao.findPublicProfile(targetUsername.toLowerCase());
    if (!target) throw new ApiError(404, 'User not found');

    const targetId = target._id.toString();
    const isOwner = Boolean(viewerId) && String(viewerId) === targetId;
    if (Boolean(target.followListsPrivate) && !isOwner) {
      throw new ApiError(403, 'This list is private');
    }

    const edges = await followDao.findFollowingEdges(targetId, LIST_PAGE_SIZE, cursor);
    const page = edges.slice(0, LIST_PAGE_SIZE);
    const hasMore = edges.length > LIST_PAGE_SIZE;
    const nextCursor = hasMore ? page.at(-1)!._id.toString() : null;
    const followingIds = page.map((e) => e.followingId.toString());

    return buildFollowListPage(followingIds, hasMore, nextCursor, viewerId ? String(viewerId) : undefined);
  },
};
