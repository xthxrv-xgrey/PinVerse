import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import ApiError from '#core/errors/ApiError.js';
import { FollowModel } from '#features/user/models/follow.model.js';
import { NotificationModel } from '#features/notification/models/notification.model.js';
import { notificationDao } from '#features/notification/dao/notification.dao.js';
import { userDao } from '#features/user/dao/user.dao.js';
import { followDao } from '#features/user/dao/follow.dao.js';
import { followService } from '#features/user/services/follow.service.js';

const ALICE_ID = '507f1f77bcf86cd799439011';
const BOB_ID = '507f1f77bcf86cd799439012';

describe('user follow & follow notifications', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('defines unique { followerId, followingId } index on FollowModel', () => {
    const indexes = FollowModel.schema.indexes();
    const uniqueIndex = indexes.find(
      ([fields, opts]) => fields.followerId === 1 && fields.followingId === 1 && opts?.unique === true
    );
    assert.ok(uniqueIndex, 'Expected unique { followerId: 1, followingId: 1 } index on FollowModel');
  });

  it('keeps like partial unique index unchanged and adds distinct follow partial unique index', () => {
    const indexes = NotificationModel.schema.indexes();
    const likeIdx = indexes.find(
      ([fields, opts]) =>
        fields.actorId === 1 &&
        fields.pinId === 1 &&
        fields.type === 1 &&
        opts?.unique === true &&
        (opts?.partialFilterExpression as { type?: string } | undefined)?.type === 'like'
    );
    const followIdx = indexes.find(
      ([fields, opts]) =>
        fields.actorId === 1 &&
        fields.recipientId === 1 &&
        fields.type === 1 &&
        opts?.unique === true &&
        (opts?.partialFilterExpression as { type?: string } | undefined)?.type === 'follow'
    );

    assert.ok(likeIdx, 'Expected existing like partial unique index to remain unchanged');
    assert.ok(followIdx, 'Expected follow partial unique index on { actorId, recipientId, type }');
    assert.ok(!NotificationModel.schema.path('pinId').isRequired);
  });

  it('rejects self-follow with 400', async () => {
    mock.method(userDao, 'findPublicProfile', async () => ({ _id: ALICE_ID, username: 'alice' }));
    const addMock = mock.method(followDao, 'add', async () => {});

    await assert.rejects(
      () => followService.follow('alice', ALICE_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 400
    );
    assert.equal(addMock.mock.callCount(), 0);
  });

  it('follows idempotently, notifies once per pair, and removes notification on unfollow', async () => {
    mock.method(userDao, 'findPublicProfile', async () => ({ _id: BOB_ID, username: 'bob' }));
    mock.method(followDao, 'add', async () => {});
    mock.method(followDao, 'remove', async () => {});
    mock.method(followDao, 'countFollowers', async () => 1);
    mock.method(followDao, 'countFollowing', async () => 2);
    const notifyMock = mock.method(notificationDao, 'upsertFollow', async () => {});
    const removeNotifMock = mock.method(notificationDao, 'deleteFollow', async () => {});

    const followRes = await followService.follow('bob', ALICE_ID);
    assert.deepEqual(followRes, { followerCount: 1, followingCount: 2, followedByMe: true });
    assert.equal(notifyMock.mock.callCount(), 1);
    assert.deepEqual(notifyMock.mock.calls[0]?.arguments, [BOB_ID, ALICE_ID]);

    const unfollowRes = await followService.unfollow('bob', ALICE_ID);
    assert.deepEqual(unfollowRes, { followerCount: 1, followingCount: 2, followedByMe: false });
    assert.equal(removeNotifMock.mock.callCount(), 1);
    assert.deepEqual(removeNotifMock.mock.calls[0]?.arguments, [BOB_ID, ALICE_ID]);
  });

  it('never fails follow or unfollow when notification DB write throws', async () => {
    mock.method(userDao, 'findPublicProfile', async () => ({ _id: BOB_ID, username: 'bob' }));
    mock.method(followDao, 'add', async () => {});
    mock.method(followDao, 'remove', async () => {});
    mock.method(followDao, 'countFollowers', async () => 1);
    mock.method(followDao, 'countFollowing', async () => 0);
    mock.method(notificationDao, 'upsertFollow', async () => {
      throw new Error('DB blip');
    });
    mock.method(notificationDao, 'deleteFollow', async () => {
      throw new Error('DB blip');
    });

    await assert.doesNotReject(() => followService.follow('bob', ALICE_ID));
    await assert.doesNotReject(() => followService.unfollow('bob', ALICE_ID));
  });

  it('returns followerCount, followingCount, and followedByMe=false for guests', async () => {
    mock.method(followDao, 'countFollowers', async () => 5);
    mock.method(followDao, 'countFollowing', async () => 3);
    const existsMock = mock.method(followDao, 'exists', async () => true);

    const guestStats = await followService.getStats(BOB_ID);
    assert.deepEqual(guestStats, { followerCount: 5, followingCount: 3, followedByMe: false });
    assert.equal(existsMock.mock.callCount(), 0);

    const viewerStats = await followService.getStats(BOB_ID, ALICE_ID);
    assert.deepEqual(viewerStats, { followerCount: 5, followingCount: 3, followedByMe: true });
    assert.equal(existsMock.mock.callCount(), 1);
  });
});
