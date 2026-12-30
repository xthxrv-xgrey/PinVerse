import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import ApiError from '#core/errors/ApiError.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { pinViewDao } from '#features/pin/dao/pin-view.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';
import { PinViewModel } from '#features/pin/models/pin-view.model.js';

const PIN_ID = '507f1f77bcf86cd799439011';
const USER_ID = '507f1f77bcf86cd799439012';
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

describe('pin views', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('defines a unique { userId, pinId } index and 30-day TTL on viewedAt', () => {
    const indexes = PinViewModel.schema.indexes();
    const uniqueIndex = indexes.find(
      ([fields, opts]) => fields.userId === 1 && fields.pinId === 1 && opts?.unique === true
    );
    const ttlIndex = indexes.find(
      ([fields, opts]) =>
        fields.viewedAt === 1 && opts?.expireAfterSeconds === THIRTY_DAYS_SECONDS
    );

    assert.ok(uniqueIndex, 'Expected unique { userId: 1, pinId: 1 } index on PinViewModel');
    assert.ok(ttlIndex, 'Expected 30-day TTL index on viewedAt');
  });

  it('records a view for an existing pin', async () => {
    mock.method(pinDao, 'exists', async () => true);
    const recordMock = mock.method(pinViewDao, 'record', async () => {});

    await assert.doesNotReject(() => pinService.recordView(PIN_ID, USER_ID));
    assert.equal(recordMock.mock.callCount(), 1);
  });

  it('throws 404 when recording a view for a non-existent pin', async () => {
    mock.method(pinDao, 'exists', async () => false);
    const recordMock = mock.method(pinViewDao, 'record', async () => {});

    await assert.rejects(
      () => pinService.recordView(PIN_ID, USER_ID),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404
    );
    assert.equal(recordMock.mock.callCount(), 0);
  });
});
