import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { redisClient } from '#config/redis.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { feedQuerySchema } from '#features/pin/schemas/pin.schema.js';
import {
  FEED_CACHE_TTL_SECONDS,
  FEED_PAGE_SIZE,
  WEIGHT_LIKE,
  WEIGHT_SAVE,
  WEIGHT_VIEW,
  feedActivityDao,
  feedService,
  feedStore,
  interleaveFeedIds,
  parseFeedCursor,
  scoreActivities,
} from '#features/pin/services/feed.service.js';

const USER_ID = '507f1f77bcf86cd799439012';
const oid = (n: number) => n.toString(16).padStart(24, '0');
const makePin = (id: string, userId = 'other-user') => ({
  _id: id,
  userId,
  title: `Pin ${id.slice(-3)}`,
  imageUrl: 'https://example.com/a.jpg',
  width: 100,
  height: 100,
  embeddingStatus: 'ready',
});

describe('personalised feed helpers', () => {
  it('scores saves (5), likes (3), and views (1) with recency decay', () => {
    const now = Date.parse('2026-12-31T00:00:00Z');
    const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000);

    const ranked = scoreActivities(
      [
        { pinId: 'old-save', timestamp: daysAgo(28), weight: WEIGHT_SAVE }, // 5 * 0.2 = 1.0
        { pinId: 'fresh-like', timestamp: daysAgo(0), weight: WEIGHT_LIKE }, // 3 * 1.0 = 3.0
        { pinId: 'fresh-view', timestamp: daysAgo(0), weight: WEIGHT_VIEW }, // 1 * 1.0 = 1.0
        { pinId: 'fresh-save', timestamp: daysAgo(0), weight: WEIGHT_SAVE }, // 5 * 1.0 = 5.0
      ],
      now
    );

    assert.equal(ranked[0], 'fresh-save');
    assert.equal(ranked[1], 'fresh-like');
  });

  it('interleaves roughly 7 similar to 3 latest without duplicates and caps at 100', () => {
    const similar = Array.from({ length: 80 }, (_, i) => `s-${i}`);
    const latest = ['s-0', 's-1', ...Array.from({ length: 50 }, (_, i) => `l-${i}`)];

    const result = interleaveFeedIds(similar, latest, 100);
    assert.equal(result.length, 100);
    assert.equal(new Set(result).size, 100);

    // First block of 10 should be 7 similar followed by 3 latest (skipping duplicate s-0, s-1)
    assert.deepEqual(result.slice(0, 7), ['s-0', 's-1', 's-2', 's-3', 's-4', 's-5', 's-6']);
    assert.deepEqual(result.slice(7, 10), ['l-0', 'l-1', 'l-2']);
  });

  it('validates and parses bare, p:<feedId>:<offset>, and l:<feedId>[:<id>] cursors', () => {
    const id = oid(42);
    assert.equal(feedQuerySchema.safeParse({ cursor: id }).success, true);
    assert.equal(feedQuerySchema.safeParse({ cursor: 'p:abc123:20' }).success, true);
    assert.equal(feedQuerySchema.safeParse({ cursor: 'l:abc123' }).success, true);
    assert.equal(feedQuerySchema.safeParse({ cursor: `l:abc123:${id}` }).success, true);
    assert.equal(feedQuerySchema.safeParse({ cursor: 'p:abc123:-5' }).success, false);
    assert.equal(feedQuerySchema.safeParse({ cursor: 'bad-cursor' }).success, false);

    assert.deepEqual(parseFeedCursor('p:abc123:40'), {
      type: 'personalised',
      feedId: 'abc123',
      offset: 40,
    });
    assert.deepEqual(parseFeedCursor('l:abc123'), { type: 'tail', feedId: 'abc123', afterId: undefined });
    assert.deepEqual(parseFeedCursor(`l:abc123:${id}`), {
      type: 'tail',
      feedId: 'abc123',
      afterId: id,
    });
  });
});

describe('feedService.getFeed', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('returns latest feed directly for guests without touching Redis or activity', async () => {
    const storeMock = mock.method(feedStore, 'get', async () => null);
    const activityMock = mock.method(feedActivityDao, 'getUserActivity', async () => ({
      saves: [],
      likes: [],
      views: [],
    }));
    mock.method(pinDao, 'findFeed', async () => [makePin(oid(10)), makePin(oid(9))]);

    const page = await feedService.getFeed(undefined, undefined);
    assert.equal(page.pins.length, 2);
    assert.equal(page.nextCursor, null);
    assert.equal(storeMock.mock.callCount(), 0);
    assert.equal(activityMock.mock.callCount(), 0);
  });

  it('falls back to latest feed when authenticated user has no activity', async () => {
    mock.method(feedStore, 'get', async () => null);
    mock.method(feedActivityDao, 'getUserActivity', async () => ({
      saves: [],
      likes: [],
      views: [],
    }));
    mock.method(pinDao, 'findFeed', async () => [makePin(oid(2)), makePin(oid(1))]);

    const page = await feedService.getFeed(undefined, USER_ID);
    assert.equal(page.pins.length, 2);
    assert.equal(page.nextCursor, null);
  });

  it('excludes own and already-saved pins from recommendations only, while latest can include them', async () => {
    const seedId = oid(1);
    const ownPinId = oid(2);
    const savedPinId = oid(3);
    const recommendedId = oid(4);

    mock.method(feedStore, 'get', async () => null);
    let storedIds: string[] = [];
    mock.method(feedStore, 'set', async (_uid: string, cached: { ids: string[] }) => {
      storedIds = cached.ids;
    });
    mock.method(feedActivityDao, 'getUserActivity', async () => ({
      saves: [{ pinId: savedPinId, createdAt: new Date() }],
      likes: [{ pinId: seedId, createdAt: new Date() }],
      views: [],
    }));
    mock.method(pinDao, 'findEmbeddingsByIds', async () => [
      { _id: seedId, embedding: [0.1, 0.2] },
    ]);
    mock.method(pinDao, 'findSimilarForFeed', async () => [
      { _id: ownPinId, userId: USER_ID },
      { _id: savedPinId, userId: 'someone-else' },
      { _id: recommendedId, userId: 'someone-else' },
    ]);
    mock.method(pinDao, 'findFeed', async (_limit: number, _cursor?: string, excludeIds?: string[]) => {
      // tailProbe after serving all 3 pins returns empty
      if (excludeIds) return [];
      // latest portion includes ownPinId and savedPinId
      return [makePin(ownPinId, USER_ID), makePin(savedPinId)];
    });
    mock.method(pinDao, 'findByIds', async (ids: string[]) =>
      ids.map((id) => makePin(id, id === ownPinId ? USER_ID : 'other'))
    );

    const page = await feedService.getFeed(undefined, USER_ID);
    // recommendedId comes FIRST (from similar), followed by ownPinId & savedPinId (from latest).
    assert.deepEqual(storedIds, [recommendedId, ownPinId, savedPinId]);
    assert.equal(page.pins.length, 3);
    assert.equal(page.nextCursor, null);
    for (const pin of page.pins) {
      assert.equal('embedding' in pin, false);
      assert.equal('publicId' in pin, false);
    }
  });

  it('refreshes the 10-minute TTL on each Redis cache read', async () => {
    const key = `feed:user:${USER_ID}`;
    Object.defineProperty(redisClient, 'isReady', { value: true, configurable: true });
    mock.method(redisClient, 'get', async (k: string) => {
      assert.equal(k, key);
      return JSON.stringify({ feedId: 'feed0001', ids: [oid(1), oid(2)] });
    });
    const expireMock = mock.method(redisClient, 'expire', async () => true);

    const cached = await feedStore.get(USER_ID);
    assert.ok(cached);
    assert.equal(cached.feedId, 'feed0001');
    assert.equal(expireMock.mock.callCount(), 1);
    assert.deepEqual(expireMock.mock.calls[0]?.arguments, [key, FEED_CACHE_TTL_SECONDS]);
  });

  it('never applies an old feedId cursor to a newly rebuilt list', async () => {
    mock.method(feedStore, 'get', async () => ({
      feedId: 'newfeed2',
      ids: Array.from({ length: 40 }, (_, i) => oid(100 + i)),
    }));
    const findByIdsMock = mock.method(pinDao, 'findByIds', async () => []);
    const findFeedMock = mock.method(pinDao, 'findFeed', async () => [makePin(oid(999))]);

    const page = await feedService.getFeed('p:oldfeed1:20', USER_ID);
    assert.equal(findByIdsMock.mock.callCount(), 0);
    assert.equal(findFeedMock.mock.callCount(), 1);
    assert.equal(page.pins.length, 1);
    assert.equal(String(page.pins[0]!._id), oid(999));
  });

  it('skips deleted cached pins without shifting offsets or skipping surviving pins', async () => {
    const ids = Array.from({ length: 25 }, (_, i) => oid(1 + i));
    const deletedSet = new Set([ids[0], ids[1]]);

    mock.method(feedStore, 'get', async () => ({ feedId: 'feeddel1', ids }));
    mock.method(pinDao, 'findByIds', async (sliceIds: string[]) =>
      sliceIds.filter((id) => !deletedSet.has(id)).map((id) => makePin(id))
    );

    const page = await feedService.getFeed('p:feeddel1:0', USER_ID);
    assert.equal(page.pins.length, FEED_PAGE_SIZE);
    assert.equal(String(page.pins[0]!._id), ids[2]);
    assert.equal(page.nextCursor, 'p:feeddel1:22');
  });

  it('starts latest continuation from newest pin skipping cached IDs after cache ends', async () => {
    const ids = Array.from({ length: FEED_PAGE_SIZE }, (_, i) => oid(10 + i));

    mock.method(feedStore, 'get', async () => ({ feedId: 'feedtail', ids }));
    mock.method(pinDao, 'findByIds', async (sliceIds: string[]) => sliceIds.map((id) => makePin(id)));

    const capturedArgs: Array<{ afterId?: string; excludeIds?: string[] }> = [];
    mock.method(pinDao, 'findFeed', async (_limit: number, afterId?: string, excludeIds?: string[]) => {
      capturedArgs.push({ afterId, excludeIds });
      return [makePin(oid(500))];
    });

    const page1 = await feedService.getFeed('p:feedtail:0', USER_ID);
    assert.equal(page1.nextCursor, 'l:feedtail');
    assert.equal(capturedArgs[0]?.afterId, undefined);
    assert.deepEqual(capturedArgs[0]?.excludeIds, ids);

    const tailPage = await feedService.getFeed('l:feedtail', USER_ID);
    assert.equal(capturedArgs[1]?.afterId, undefined);
    assert.deepEqual(capturedArgs[1]?.excludeIds, ids);
    assert.equal(tailPage.pins.length, 1);
    assert.equal(tailPage.nextCursor, null);
  });

  it('falls back cleanly without stalling or looping when cache expired mid-scroll', async () => {
    mock.method(feedStore, 'get', async () => null);
    mock.method(pinDao, 'findFeed', async () =>
      Array.from({ length: FEED_PAGE_SIZE + 1 }, (_, i) => makePin(oid(200 - i)))
    );

    const page = await feedService.getFeed('p:expired1:20', USER_ID);
    assert.equal(page.pins.length, FEED_PAGE_SIZE);
    // Uses bare monotonic ObjectId cursor for subsequent latest pagination
    assert.match(page.nextCursor ?? '', /^[0-9a-f]{24}$/);
  });

  it('handles a user with activity when the app only has a few pins', async () => {
    const seedId = oid(1);
    const other1 = oid(2);
    const other2 = oid(3);

    mock.method(feedStore, 'get', async () => null);
    mock.method(feedStore, 'set', async () => {});
    mock.method(feedActivityDao, 'getUserActivity', async () => ({
      saves: [],
      likes: [{ pinId: seedId, createdAt: new Date() }],
      views: [],
    }));
    mock.method(pinDao, 'findEmbeddingsByIds', async () => [
      { _id: seedId, embedding: [0.5, 0.5] },
    ]);
    mock.method(pinDao, 'findSimilarForFeed', async () => [
      { _id: other1, userId: 'u2' },
    ]);
    mock.method(pinDao, 'findFeed', async (_limit: number, _cursor?: string, excludeIds?: string[]) => {
      if (excludeIds) return [];
      return [makePin(seedId), makePin(other1), makePin(other2)];
    });
    mock.method(pinDao, 'findByIds', async (sliceIds: string[]) => sliceIds.map((id) => makePin(id)));

    const page = await feedService.getFeed(undefined, USER_ID);
    assert.equal(page.pins.length, 3);
    assert.equal(new Set(page.pins.map((p) => p._id)).size, 3);
    assert.equal(page.nextCursor, null);
  });

  it('falls back to latest feed when vector search throws for all seeds', async () => {
    const seedId = oid(1);
    mock.method(feedStore, 'get', async () => null);
    mock.method(feedActivityDao, 'getUserActivity', async () => ({
      saves: [],
      likes: [{ pinId: seedId, createdAt: new Date() }],
      views: [],
    }));
    mock.method(pinDao, 'findEmbeddingsByIds', async () => [
      { _id: seedId, embedding: [0.5, 0.5] },
    ]);
    mock.method(pinDao, 'findSimilarForFeed', async () => {
      throw new Error('Vector index unavailable');
    });
    mock.method(pinDao, 'findFeed', async () => [makePin(oid(10)), makePin(oid(9))]);

    const page = await feedService.getFeed(undefined, USER_ID);
    assert.equal(page.pins.length, 2);
    assert.equal(page.nextCursor, null);
  });
});
