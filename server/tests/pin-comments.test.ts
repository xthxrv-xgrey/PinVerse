import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ai } from '#config/gemini.js';
import ApiError from '#core/errors/ApiError.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { commentDao } from '#features/pin/dao/comment.dao.js';
import { commentService } from '#features/pin/services/comment.service.js';
import { CommentModel } from '#features/pin/models/comment.model.js';
import { createCommentBodySchema } from '#features/pin/schemas/pin.schema.js';

const PIN_ID = '507f1f77bcf86cd799439011';
const OTHER_PIN_ID = '507f1f77bcf86cd799439099';
const COMMENT_ID = '507f1f77bcf86cd799439022';
const PIN_OWNER_ID = '507f1f77bcf86cd799439012';
const AUTHOR_ID = '507f1f77bcf86cd799439013';
const STRANGER_ID = '507f1f77bcf86cd799439014';

describe('pin comments', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('defines maxlength 300 and { pinId: 1, _id: -1 } index on CommentModel', () => {
    const textPath = CommentModel.schema.path('text') as unknown as {
      options?: { maxlength?: number };
    };
    assert.equal(textPath.options?.maxlength, 300);

    const indexes = CommentModel.schema.indexes();
    const listIndex = indexes.find(([fields]) => fields.pinId === 1 && fields._id === -1);
    assert.ok(listIndex, 'Expected { pinId: 1, _id: -1 } index on CommentModel');
  });

  it('validates comment length between 1 and 300 characters', () => {
    assert.equal(createCommentBodySchema.safeParse({ text: '   ' }).success, false);
    assert.equal(createCommentBodySchema.safeParse({ text: 'a'.repeat(301) }).success, false);
    const valid = createCommentBodySchema.safeParse({ text: '  Nice photo!  ' });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.text, 'Nice photo!');
    }
  });

  it('lists comments for an existing pin and throws 404 when pin is missing', async () => {
    mock.method(pinDao, 'exists', async () => true);
    mock.method(commentDao, 'findByPin', async () => ({
      comments: [{ _id: COMMENT_ID, text: 'Hello' }],
      nextCursor: null,
    }));

    const result = await commentService.list(PIN_ID);
    assert.equal(result.comments.length, 1);
    assert.equal(result.nextCursor, null);

    mock.restoreAll();
    mock.method(pinDao, 'exists', async () => false);
    await assert.rejects(
      () => commentService.list(PIN_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404
    );
  });

  it('creates a comment only when moderation returns strictly allowed=true', async () => {
    mock.method(pinDao, 'findOwnerId', async () => AUTHOR_ID);
    mock.method(ai.models, 'generateContent', async () => ({
      text: JSON.stringify({ allowed: true, reason: 'safe' }),
    }));
    const createMock = mock.method(commentDao, 'create', async (data: { text: string }) => ({
      _id: COMMENT_ID,
      ...data,
    }));

    const created = await commentService.create(PIN_ID, AUTHOR_ID, 'Great lighting');
    assert.equal(created.text, 'Great lighting');
    assert.equal(createMock.mock.callCount(), 1);
  });

  it('fails closed with 422 and does not save when moderation rejects or errors', async () => {
    mock.method(pinDao, 'findOwnerId', async () => AUTHOR_ID);
    const createMock = mock.method(commentDao, 'create', async () => {
      throw new Error('should not be called');
    });

    mock.method(ai.models, 'generateContent', async () => {
      throw new Error('Gemini unavailable');
    });

    await assert.rejects(
      () => commentService.create(PIN_ID, AUTHOR_ID, 'Some comment'),
      (err: unknown) => err instanceof ApiError && err.statusCode === 422
    );
    assert.equal(createMock.mock.callCount(), 0);
  });

  it('allows delete by comment author or pin owner, rejects others with 403', async () => {
    mock.method(pinDao, 'findById', async () => ({ _id: PIN_ID, userId: PIN_OWNER_ID }));
    mock.method(commentDao, 'findById', async () => ({
      _id: COMMENT_ID,
      pinId: PIN_ID,
      userId: AUTHOR_ID,
    }));
    const deleteMock = mock.method(commentDao, 'deleteById', async () => ({ deletedCount: 1 }));
    const { notificationService } = await import(
      '#features/notification/services/notification.service.js'
    );
    mock.method(notificationService, 'removeCommentNotification', async () => {});

    await assert.doesNotReject(() => commentService.remove(PIN_ID, COMMENT_ID, AUTHOR_ID));
    await assert.doesNotReject(() => commentService.remove(PIN_ID, COMMENT_ID, PIN_OWNER_ID));
    assert.equal(deleteMock.mock.callCount(), 2);

    await assert.rejects(
      () => commentService.remove(PIN_ID, COMMENT_ID, STRANGER_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 403
    );
    assert.equal(deleteMock.mock.callCount(), 2);
  });

  it('throws 404 when comment belongs to a different pin', async () => {
    mock.method(pinDao, 'findById', async () => ({ _id: PIN_ID, userId: PIN_OWNER_ID }));
    mock.method(commentDao, 'findById', async () => ({
      _id: COMMENT_ID,
      pinId: OTHER_PIN_ID,
      userId: AUTHOR_ID,
    }));
    const deleteMock = mock.method(commentDao, 'deleteById', async () => ({ deletedCount: 1 }));
    const { notificationService } = await import(
      '#features/notification/services/notification.service.js'
    );
    mock.method(notificationService, 'removeCommentNotification', async () => {});

    await assert.rejects(
      () => commentService.remove(PIN_ID, COMMENT_ID, PIN_OWNER_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404
    );
    assert.equal(deleteMock.mock.callCount(), 0);
  });
});
