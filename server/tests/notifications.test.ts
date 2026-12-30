import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import ApiError from '#core/errors/ApiError.js';
import { ai } from '#config/gemini.js';
import { NotificationModel } from '#features/notification/models/notification.model.js';
import { notificationDao } from '#features/notification/dao/notification.dao.js';
import { notificationService } from '#features/notification/services/notification.service.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { likeDao } from '#features/pin/dao/like.dao.js';
import { commentDao } from '#features/pin/dao/comment.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';
import { commentService } from '#features/pin/services/comment.service.js';

const PIN_ID = '507f1f77bcf86cd799439011';
const COMMENT_ID = '507f1f77bcf86cd799439022';
const OWNER_ID = '507f1f77bcf86cd799439012';
const ACTOR_ID = '507f1f77bcf86cd799439013';
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

describe('notifications', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('defines 30-day TTL on createdAt and partial unique index for like notifications', () => {
    const indexes = NotificationModel.schema.indexes();

    const ttlIndex = indexes.find(
      ([fields, opts]) =>
        fields.createdAt === 1 && opts?.expireAfterSeconds === THIRTY_DAYS_SECONDS
    );
    const uniqueLikeIndex = indexes.find(
      ([fields, opts]) =>
        fields.actorId === 1 &&
        fields.pinId === 1 &&
        fields.type === 1 &&
        opts?.unique === true &&
        (opts?.partialFilterExpression as { type?: string } | undefined)?.type === 'like'
    );

    assert.ok(ttlIndex, 'Expected 30-day TTL index on createdAt');
    assert.ok(uniqueLikeIndex, 'Expected partial unique index for type=like');
  });

  it('does not notify when user likes or comments on their own pin', async () => {
    const upsertMock = mock.method(notificationDao, 'upsertLike', async () => {});
    const createMock = mock.method(notificationDao, 'createComment', async () => {});

    await notificationService.notifyLike(OWNER_ID, OWNER_ID, PIN_ID);
    await notificationService.notifyComment(OWNER_ID, OWNER_ID, PIN_ID, COMMENT_ID);

    assert.equal(upsertMock.mock.callCount(), 0);
    assert.equal(createMock.mock.callCount(), 0);
  });

  it('creates like notification for another user and removes it on unlike', async () => {
    mock.method(pinDao, 'findOwnerId', async () => OWNER_ID);
    mock.method(likeDao, 'add', async () => {});
    mock.method(likeDao, 'remove', async () => {});
    mock.method(likeDao, 'countByPin', async () => 1);
    const upsertMock = mock.method(notificationDao, 'upsertLike', async () => {});
    const deleteMock = mock.method(notificationDao, 'deleteLike', async () => {});

    await pinService.like(PIN_ID, ACTOR_ID);
    assert.equal(upsertMock.mock.callCount(), 1);
    assert.deepEqual(upsertMock.mock.calls[0]?.arguments, [OWNER_ID, ACTOR_ID, PIN_ID]);

    await pinService.unlike(PIN_ID, ACTOR_ID);
    assert.equal(deleteMock.mock.callCount(), 1);
    assert.deepEqual(deleteMock.mock.calls[0]?.arguments, [ACTOR_ID, PIN_ID]);
  });

  it('never fails like or unlike if notification DB write throws', async () => {
    mock.method(pinDao, 'findOwnerId', async () => OWNER_ID);
    mock.method(likeDao, 'add', async () => {});
    mock.method(likeDao, 'remove', async () => {});
    mock.method(likeDao, 'countByPin', async () => 1);
    mock.method(notificationDao, 'upsertLike', async () => {
      throw new Error('DB blip');
    });
    mock.method(notificationDao, 'deleteLike', async () => {
      throw new Error('DB blip');
    });

    await assert.doesNotReject(() => pinService.like(PIN_ID, ACTOR_ID));
    await assert.doesNotReject(() => pinService.unlike(PIN_ID, ACTOR_ID));
  });

  it('never fails comment create or delete if notification DB write throws', async () => {
    mock.method(pinDao, 'findOwnerId', async () => OWNER_ID);
    mock.method(pinDao, 'findById', async () => ({ _id: PIN_ID, userId: OWNER_ID }));
    mock.method(ai.models, 'generateContent', async () => ({
      text: JSON.stringify({ allowed: true, reason: 'safe' }),
    }));
    mock.method(commentDao, 'create', async (data: { text: string }) => ({
      _id: COMMENT_ID,
      ...data,
    }));
    mock.method(commentDao, 'findById', async () => ({
      _id: COMMENT_ID,
      pinId: PIN_ID,
      userId: ACTOR_ID,
    }));
    mock.method(commentDao, 'deleteById', async () => ({ deletedCount: 1 }));

    const createNotifMock = mock.method(notificationDao, 'createComment', async () => {
      throw new Error('DB blip');
    });
    const deleteNotifMock = mock.method(notificationDao, 'deleteByComment', async () => {
      throw new Error('DB blip');
    });

    await assert.doesNotReject(() => commentService.create(PIN_ID, ACTOR_ID, 'Nice!'));
    await assert.doesNotReject(() => commentService.remove(PIN_ID, COMMENT_ID, ACTOR_ID));
    assert.equal(createNotifMock.mock.callCount(), 1);
    assert.equal(deleteNotifMock.mock.callCount(), 1);
  });

  it('scopes list, unreadCount, and markAllRead strictly to recipientId', async () => {
    const findMock = mock.method(notificationDao, 'findByRecipient', async () => ({
      notifications: [],
      nextCursor: null,
    }));
    const countMock = mock.method(notificationDao, 'countUnread', async () => 3);
    const markMock = mock.method(notificationDao, 'markAllRead', async () => 3);

    await notificationService.list(OWNER_ID);
    const unread = await notificationService.unreadCount(OWNER_ID);
    const marked = await notificationService.markAllRead(OWNER_ID);

    assert.equal(findMock.mock.calls[0]?.arguments[0], OWNER_ID);
    assert.equal(countMock.mock.calls[0]?.arguments[0], OWNER_ID);
    assert.equal(markMock.mock.calls[0]?.arguments[0], OWNER_ID);
    assert.deepEqual(unread, { count: 3 });
    assert.deepEqual(marked, { count: 0 });
  });

  it('marks a single notification read idempotently and returns 404 for non-recipient', async () => {
    const notifId = '507f1f77bcf86cd799439055';
    const readAt = new Date('2026-12-31T00:00:00Z');
    const markOneMock = mock.method(
      notificationDao,
      'markReadById',
      async (id: string, recipientId: string) =>
        id === notifId && recipientId === OWNER_ID ? { _id: notifId, readAt } : null
    );

    const first = await notificationService.markRead(notifId, OWNER_ID);
    const second = await notificationService.markRead(notifId, OWNER_ID);
    assert.deepEqual(first, { _id: notifId, readAt });
    assert.deepEqual(second, { _id: notifId, readAt });
    assert.equal(markOneMock.mock.callCount(), 2);

    await assert.rejects(
      () => notificationService.markRead(notifId, ACTOR_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404
    );
  });
});
