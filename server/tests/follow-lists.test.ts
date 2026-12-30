import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { FollowModel } from '#features/user/models/follow.model.js';
import { userDao } from '#features/user/dao/user.dao.js';
import { followDao } from '#features/user/dao/follow.dao.js';
import { followService } from '#features/user/services/follow.service.js';
import { meController } from '#features/auth/controllers/me.controller.js';
import { updateProfileSchema } from '#features/user/schemas/user.schema.js';

const OWNER_ID = '507f1f77bcf86cd799439011';
const FOLLOWER_ID = '507f1f77bcf86cd799439012';
const STRANGER_ID = '507f1f77bcf86cd799439013';
const EDGE_1 = '507f1f77bcf86cd7994390aa';

describe('follow list indexes & settings', () => {
  it('defines unique { followerId, followingId }, { followerId, _id: -1 }, and { followingId, _id: -1 } without old { followingId: 1 }', () => {
    const indexes = FollowModel.schema.indexes();
    assert.ok(
      indexes.find(
        ([f, o]) => f.followerId === 1 && f.followingId === 1 && o?.unique === true
      )
    );
    assert.ok(indexes.find(([f]) => f.followerId === 1 && f._id === -1));
    assert.ok(indexes.find(([f]) => f.followingId === 1 && f._id === -1));
    assert.equal(
      indexes.find(([f]) => Object.keys(f).length === 1 && f.followingId === 1),
      undefined
    );
  });

  it('accepts followListsPrivate boolean in updateProfileSchema', () => {
    assert.equal(updateProfileSchema.safeParse({ followListsPrivate: true }).success, true);
    assert.equal(updateProfileSchema.safeParse({ followListsPrivate: false }).success, true);
    assert.equal(updateProfileSchema.safeParse({ followListsPrivate: 'yes' }).success, false);
  });

  it('returns followListsPrivate boolean from GET /auth/me', () => {
    let payload: Record<string, unknown> | undefined;
    const res = {
      status: () => res,
      json: (body: Record<string, unknown>) => {
        payload = body;
        return res;
      },
    } as unknown as Response;

    meController(
      {
        user: {
          _id: OWNER_ID,
          name: 'Alice',
          username: 'alice',
          email: 'alice@example.com',
          avatar: '',
          bio: '',
        },
      } as unknown as Request,
      res
    );

    const data = (payload as { data?: { user?: Record<string, unknown> } } | undefined)?.data;
    assert.equal(data?.user?.followListsPrivate, false);

    meController(
      {
        user: {
          _id: OWNER_ID,
          name: 'Alice',
          username: 'alice',
          email: 'alice@example.com',
          avatar: '',
          bio: '',
          followListsPrivate: true,
        },
      } as unknown as Request,
      res
    );
    const data2 = (payload as { data?: { user?: Record<string, unknown> } } | undefined)?.data;
    assert.equal(data2?.user?.followListsPrivate, true);
  });
});

describe('follow lists privacy & projection', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  const setupPublicMocks = (followListsPrivate?: boolean) => {
    mock.method(userDao, 'findPublicProfile', async () => ({
      _id: OWNER_ID,
      username: 'alice',
      ...(followListsPrivate !== undefined ? { followListsPrivate } : {}),
    }));
    mock.method(followDao, 'findFollowerEdges', async () => [
      { _id: EDGE_1, followerId: FOLLOWER_ID },
    ]);
    mock.method(followDao, 'findFollowingEdges', async () => [
      { _id: EDGE_1, followingId: FOLLOWER_ID },
    ]);
    mock.method(userDao, 'findSummariesByIds', async () => [
      {
        _id: FOLLOWER_ID,
        name: 'Bob',
        username: 'bob',
        avatar: 'https://example.com/bob.jpg',
        email: 'bob@example.com',
        googleId: 'g-123',
      },
    ]);
    return mock.method(
      followDao,
      'findFollowedIds',
      async () => new Set([FOLLOWER_ID])
    );
  };

  it('allows owner, follower, stranger, and guest on public lists (false or missing)', async () => {
    for (const setting of [false, undefined]) {
      const followedIdsMock = setupPublicMocks(setting);

      for (const viewer of [OWNER_ID, FOLLOWER_ID, STRANGER_ID, undefined]) {
        const followers = await followService.listFollowers('alice', viewer);
        const following = await followService.listFollowing('alice', viewer);

        assert.equal(followers.users.length, 1);
        assert.equal(following.users.length, 1);

        assert.deepEqual(Object.keys(followers.users[0]!).sort(), [
          'avatar',
          'followedByMe',
          'name',
          'username',
        ]);
        assert.equal(followers.users[0]!.followedByMe, Boolean(viewer));
      }

      // Single batched $in lookup per authenticated list read (3 viewers * 2 lists = 6 calls)
      assert.equal(followedIdsMock.mock.callCount(), 6);
      mock.restoreAll();
    }
  });

  it('allows owner to read their own private lists and returns 403 to follower, stranger, and guest', async () => {
    setupPublicMocks(true);

    const ownerFollowers = await followService.listFollowers('alice', OWNER_ID);
    const ownerFollowing = await followService.listFollowing('alice', OWNER_ID);
    assert.equal(ownerFollowers.users.length, 1);
    assert.equal(ownerFollowing.users.length, 1);

    for (const viewer of [FOLLOWER_ID, STRANGER_ID, undefined]) {
      await assert.rejects(
        () => followService.listFollowers('alice', viewer),
        (err: unknown) => err instanceof ApiError && err.statusCode === 403
      );
      await assert.rejects(
        () => followService.listFollowing('alice', viewer),
        (err: unknown) => err instanceof ApiError && err.statusCode === 403
      );
    }
  });
});
