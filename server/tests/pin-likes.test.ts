import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import ApiError from '#core/errors/ApiError.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { likeDao } from '#features/pin/dao/like.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';
import { LikeModel } from '#features/pin/models/like.model.js';

const PIN_ID = '507f1f77bcf86cd799439011';
const USER_ID = '507f1f77bcf86cd799439012';

describe('pin likes', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('defines a unique compound index on { userId, pinId }', () => {
    const indexes = LikeModel.schema.indexes();
    const uniqueIndex = indexes.find(
      ([fields, opts]) => fields.userId === 1 && fields.pinId === 1 && opts?.unique === true
    );
    assert.ok(uniqueIndex, 'Expected unique { userId: 1, pinId: 1 } index on LikeModel');
  });

  it('returns likeCount and likedByMe=false for guests on getById', async () => {
    mock.method(pinDao, 'findById', async () => ({ _id: PIN_ID, title: 'Test pin' }));
    mock.method(likeDao, 'countByPin', async () => 7);
    const existsMock = mock.method(likeDao, 'exists', async () => true);

    const pin = await pinService.getById(PIN_ID);
    assert.equal(pin.likeCount, 7);
    assert.equal(pin.likedByMe, false);
    assert.equal(existsMock.mock.callCount(), 0);
  });

  it('returns likeCount and likedByMe for authenticated viewer on getById', async () => {
    mock.method(pinDao, 'findById', async () => ({ _id: PIN_ID, title: 'Test pin' }));
    mock.method(likeDao, 'countByPin', async () => 4);
    mock.method(likeDao, 'exists', async () => true);

    const pin = await pinService.getById(PIN_ID, USER_ID);
    assert.equal(pin.likeCount, 4);
    assert.equal(pin.likedByMe, true);
  });

  it('likes a pin idempotently and returns updated count', async () => {
    mock.method(pinDao, 'findOwnerId', async () => USER_ID);
    const addMock = mock.method(likeDao, 'add', async () => {});
    mock.method(likeDao, 'countByPin', async () => 1);

    const first = await pinService.like(PIN_ID, USER_ID);
    const second = await pinService.like(PIN_ID, USER_ID);

    assert.deepEqual(first, { likeCount: 1, likedByMe: true });
    assert.deepEqual(second, { likeCount: 1, likedByMe: true });
    assert.equal(addMock.mock.callCount(), 2);
  });

  it('throws 404 when liking a non-existent pin', async () => {
    mock.method(pinDao, 'findOwnerId', async () => null);

    await assert.rejects(
      () => pinService.like(PIN_ID, USER_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404
    );
  });

  it('unlikes a pin idempotently and returns updated count', async () => {
    const removeMock = mock.method(likeDao, 'remove', async () => {});
    mock.method(likeDao, 'countByPin', async () => 0);
    // Avoid touching MongoDB for notification cleanup in unit test
    const { notificationService } = await import(
      '#features/notification/services/notification.service.js'
    );
    mock.method(notificationService, 'removeLikeNotification', async () => {});

    const first = await pinService.unlike(PIN_ID, USER_ID);
    const second = await pinService.unlike(PIN_ID, USER_ID);

    assert.deepEqual(first, { likeCount: 0, likedByMe: false });
    assert.deepEqual(second, { likeCount: 0, likedByMe: false });
    assert.equal(removeMock.mock.callCount(), 2);
  });
});
