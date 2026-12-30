import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createServer } from 'node:http';
import { redisClient, connectRedis } from '#config/redis.js';
import { authLogoutAllLimiter } from '#core/middlewares/rateLimit.middleware.js';

async function startTestApp() {
  const app = express();
  app.use((req, _res, next) => {
    req.user = { _id: { toString: () => '507f1f77bcf86cd799439012' } } as never;
    next();
  });
  app.post('/test-limit', authLogoutAllLimiter, (_req, res) => {
    res.status(200).json({ ok: true });
  });

  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Invalid address');
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

describe('Redis rate limiter fail-open behavior', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('connectRedis fails fast without throwing when Redis is down at startup', async () => {
    mock.method(redisClient, 'connect', async () => {
      throw new Error('ECONNREFUSED');
    });

    const start = Date.now();
    await assert.doesNotReject(() => connectRedis());
    assert.ok(Date.now() - start < 1000);
  });

  it('passes requests through without hanging when Redis errors while running', async () => {
    mock.method(redisClient, 'sendCommand', async () => {
      throw new Error('Redis connection closed');
    });

    const { server, baseUrl } = await startTestApp();
    try {
      const start = Date.now();
      const res = await fetch(`${baseUrl}/test-limit`, { method: 'POST' });
      const body = (await res.json()) as { ok: boolean };
      assert.equal(res.status, 200);
      assert.equal(body.ok, true);
      assert.ok(Date.now() - start < 1000);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('recovers and enforces 429 when Redis connects after store init', async () => {
    let loaded = false;
    let count = 0;
    const sendMock = mock.method(redisClient, 'sendCommand', async (args: string[]) => {
      if (args[0] === 'SCRIPT' && args[1] === 'LOAD') {
        loaded = true;
        return 'sha-test';
      }
      if (args[0] === 'EVALSHA') {
        if (!loaded) {
          throw new Error('NOSCRIPT No matching script');
        }
        count += 1;
        return [count, 60_000];
      }
      return null;
    });

    const { server, baseUrl } = await startTestApp();
    try {
      // Simulate requests after Redis comes up (limit for authLogoutAllLimiter is 10)
      const statuses: number[] = [];
      for (let i = 0; i < 11; i++) {
        const res = await fetch(`${baseUrl}/test-limit`, { method: 'POST' });
        statuses.push(res.status);
      }
      assert.deepEqual(statuses.slice(0, 10), Array(10).fill(200));
      assert.equal(statuses[10], 429);
      assert.ok(sendMock.mock.callCount() >= 11);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
