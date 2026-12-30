import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Types } from 'mongoose';
import { sessionDao } from '#features/auth/dao/session.dao.js';
import { refreshSession } from '#features/auth/utils/session.util.js';
import { generateRefreshToken, hashRefreshToken } from '#features/auth/utils/token.utils.js';

describe('refreshSession grace window', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('rotates the refresh token on first request', async () => {
    const userId = new Types.ObjectId().toString();
    const sessionId = new Types.ObjectId().toString();
    const oldToken = generateRefreshToken(userId, sessionId);
    const oldHash = hashRefreshToken(oldToken);

    const rotateMock = mock.method(
      sessionDao,
      'rotate',
      async (_id: string, passedOldHash: string, newHash: string) => ({
        _id: sessionId,
        userId,
        refreshTokenHash: newHash,
        previousRefreshTokenHash: passedOldHash,
      })
    );
    const graceMock = mock.method(sessionDao, 'findWithinGrace', async () => null);
    const deleteMock = mock.method(sessionDao, 'deleteById', async () => ({ deletedCount: 1 }));

    const result = await refreshSession(oldToken);

    assert.ok(result);
    assert.ok(result.accessToken);
    assert.ok(result.refreshToken);
    assert.notEqual(result.refreshToken, oldToken);
    assert.equal(rotateMock.mock.callCount(), 1);
    assert.equal(rotateMock.mock.calls[0]?.arguments[1], oldHash);
    assert.equal(graceMock.mock.callCount(), 0);
    assert.equal(deleteMock.mock.callCount(), 0);
  });

  it('does not delete session or overwrite newest refresh token within grace window', async () => {
    const userId = new Types.ObjectId().toString();
    const sessionId = new Types.ObjectId().toString();
    const oldToken = generateRefreshToken(userId, sessionId);
    const newestHash = hashRefreshToken(generateRefreshToken(userId, sessionId));

    mock.method(sessionDao, 'rotate', async () => null);
    const graceMock = mock.method(sessionDao, 'findWithinGrace', async () => ({
      _id: sessionId,
      userId,
      refreshTokenHash: newestHash,
      previousRefreshTokenHash: hashRefreshToken(oldToken),
      previousTokenExpiresAt: new Date(Date.now() + 10_000),
    }));
    const deleteMock = mock.method(sessionDao, 'deleteById', async () => ({ deletedCount: 1 }));

    const result = await refreshSession(oldToken);

    assert.ok(result);
    assert.ok(result.accessToken);
    assert.equal(result.refreshToken, null);
    assert.equal(result.session.refreshTokenHash, newestHash);
    assert.equal(graceMock.mock.callCount(), 1);
    assert.equal(deleteMock.mock.callCount(), 0);
  });

  it('deletes the session when reused after the grace window expires', async () => {
    const userId = new Types.ObjectId().toString();
    const sessionId = new Types.ObjectId().toString();
    const oldToken = generateRefreshToken(userId, sessionId);

    mock.method(sessionDao, 'rotate', async () => null);
    const graceMock = mock.method(sessionDao, 'findWithinGrace', async () => null);
    const deleteMock = mock.method(sessionDao, 'deleteById', async () => ({ deletedCount: 1 }));

    const result = await refreshSession(oldToken);

    assert.equal(result, null);
    assert.equal(graceMock.mock.callCount(), 1);
    assert.equal(deleteMock.mock.callCount(), 1);
    assert.equal(deleteMock.mock.calls[0]?.arguments[0], sessionId);
  });
});
