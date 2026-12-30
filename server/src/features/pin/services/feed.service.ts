import { randomBytes } from 'node:crypto';
import logger from '#config/logger.js';
import { redisClient } from '#config/redis.js';
import { BoardPinModel } from '#features/board/models/board-pin.model.js';
import { LikeModel } from '../models/like.model.js';
import { PinViewModel } from '../models/pin-view.model.js';
import { pinDao } from '../dao/pin.dao.js';

export const FEED_PAGE_SIZE = 20;
export const FEED_CACHE_LIMIT = 100;
export const FEED_CACHE_TTL_SECONDS = 600; // 10 minutes
export const MAX_SEEDS = 5;
const SIMILAR_PER_SEED = 25;
const ACTIVITY_SAMPLE_LIMIT = 100;
const DAY_MS = 24 * 60 * 60 * 1000;
const SIMILAR_BATCH = 7;
const LATEST_BATCH = 3;

export const WEIGHT_SAVE = 5;
export const WEIGHT_LIKE = 3;
export const WEIGHT_VIEW = 1;

export interface CachedFeed {
  feedId: string;
  ids: string[];
}

export type ActivityItem = {
  pinId: string;
  timestamp: Date;
  weight: number;
};

export const feedCacheKey = (userId: string) => `feed:user:${userId}`;

/**
 * Pure helper: computes recency-weighted pin scores.
 * decay = 1 / (1 + ageDays / 7)
 */
export const scoreActivities = (activities: ActivityItem[], now = Date.now()): string[] => {
  const scores = new Map<string, number>();

  for (const item of activities) {
    const ageMs = Math.max(0, now - item.timestamp.getTime());
    const ageDays = ageMs / DAY_MS;
    const decay = 1 / (1 + ageDays / 7);
    const prev = scores.get(item.pinId) ?? 0;
    scores.set(item.pinId, prev + item.weight * decay);
  }

  return [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([pinId]) => pinId);
};

/**
 * Pure helper: interleaves ~7 similar to 3 latest up to `limit` unique IDs.
 * Note: own and saved exclusions are applied to `similarIds` before calling this;
 * `latestIds` may include them.
 */
export const interleaveFeedIds = (
  similarIds: string[],
  latestIds: string[],
  limit = FEED_CACHE_LIMIT
): string[] => {
  const result: string[] = [];
  const seen = new Set<string>();
  let sIdx = 0;
  let lIdx = 0;

  const takeFrom = (source: string[], startIdx: number, count: number): number => {
    let idx = startIdx;
    let added = 0;
    while (idx < source.length && added < count && result.length < limit) {
      const id = source[idx++]!;
      if (!seen.has(id)) {
        seen.add(id);
        result.push(id);
        added++;
      }
    }
    return idx;
  };

  while (result.length < limit && (sIdx < similarIds.length || lIdx < latestIds.length)) {
    const before = result.length;
    sIdx = takeFrom(similarIds, sIdx, SIMILAR_BATCH);
    lIdx = takeFrom(latestIds, lIdx, LATEST_BATCH);
    if (result.length === before) break;
  }

  return result;
};

/**
 * Pure helper: parses a feed cursor string.
 */
export const parseFeedCursor = (
  cursor?: string
):
  | { type: 'none' }
  | { type: 'latest'; afterId: string }
  | { type: 'personalised'; feedId: string; offset: number }
  | { type: 'tail'; feedId: string; afterId?: string } => {
  if (!cursor) return { type: 'none' };

  if (/^[0-9a-fA-F]{24}$/.test(cursor)) {
    return { type: 'latest', afterId: cursor };
  }

  const pMatch = /^p:([0-9a-zA-Z]{1,32}):(\d+)$/.exec(cursor);
  if (pMatch) {
    return { type: 'personalised', feedId: pMatch[1]!, offset: Number(pMatch[2]) };
  }

  const lMatch = /^l:([0-9a-zA-Z]{1,32})(?::([0-9a-fA-F]{24}))?$/.exec(cursor);
  if (lMatch) {
    return { type: 'tail', feedId: lMatch[1]!, afterId: lMatch[2] };
  }

  return { type: 'none' };
};

export const feedStore = {
  get: async (userId: string): Promise<CachedFeed | null> => {
    if (!redisClient.isReady) return null;
    try {
      const key = feedCacheKey(userId);
      const raw = await redisClient.get(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as unknown;
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        typeof (parsed as CachedFeed).feedId !== 'string' ||
        !Array.isArray((parsed as CachedFeed).ids)
      ) {
        return null;
      }
      // Refresh the 10-minute TTL on each page read.
      await redisClient.expire(key, FEED_CACHE_TTL_SECONDS);
      return {
        feedId: (parsed as CachedFeed).feedId,
        ids: (parsed as CachedFeed).ids.filter((id): id is string => typeof id === 'string'),
      };
    } catch (error) {
      logger.error({ err: error, userId }, 'Redis feed cache read failed');
      return null;
    }
  },

  set: async (userId: string, cached: CachedFeed): Promise<void> => {
    if (!redisClient.isReady) return;
    try {
      await redisClient.set(feedCacheKey(userId), JSON.stringify(cached), {
        EX: FEED_CACHE_TTL_SECONDS,
      });
    } catch (error) {
      logger.error({ err: error, userId }, 'Redis feed cache write failed');
    }
  },
};

export const feedActivityDao = {
  getUserActivity: async (userId: string) => {
    const [saves, likes, views] = await Promise.all([
      BoardPinModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(ACTIVITY_SAMPLE_LIMIT)
        .select('pinId createdAt')
        .lean(),
      LikeModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(ACTIVITY_SAMPLE_LIMIT)
        .select('pinId createdAt')
        .lean(),
      PinViewModel.find({ userId })
        .sort({ viewedAt: -1 })
        .limit(ACTIVITY_SAMPLE_LIMIT)
        .select('pinId viewedAt')
        .lean(),
    ]);

    return { saves, likes, views };
  },
};

const getLatestPage = async (afterId?: string, excludeIds?: string[]) => {
  const rows = await pinDao.findFeed(FEED_PAGE_SIZE + 1, afterId, excludeIds);
  const pins = rows.slice(0, FEED_PAGE_SIZE);
  const nextCursor = rows.length > FEED_PAGE_SIZE ? String(pins.at(-1)!._id) : null;
  return { pins, nextCursor };
};

const buildPersonalisedIds = async (userId: string): Promise<string[] | null> => {
  const { saves, likes, views } = await feedActivityDao.getUserActivity(userId);
  const activities: ActivityItem[] = [
    ...saves.map((s) => ({
      pinId: s.pinId.toString(),
      timestamp: s.createdAt ?? new Date(),
      weight: WEIGHT_SAVE,
    })),
    ...likes.map((l) => ({
      pinId: l.pinId.toString(),
      timestamp: l.createdAt ?? new Date(),
      weight: WEIGHT_LIKE,
    })),
    ...views.map((v) => ({
      pinId: v.pinId.toString(),
      timestamp: v.viewedAt ?? new Date(),
      weight: WEIGHT_VIEW,
    })),
  ];

  if (activities.length === 0) return null;

  const rankedIds = scoreActivities(activities);
  const candidateSeedDocs = await pinDao.findEmbeddingsByIds(rankedIds.slice(0, 25));
  const seedDocMap = new Map(
    candidateSeedDocs
      .filter((doc) => Array.isArray(doc.embedding) && doc.embedding.length > 0)
      .map((doc) => [doc._id.toString(), doc.embedding as number[]])
  );

  const seeds = rankedIds
    .filter((id) => seedDocMap.has(id))
    .slice(0, MAX_SEEDS)
    .map((id) => ({ id, embedding: seedDocMap.get(id)! }));

  if (seeds.length === 0) return null;

  const savedSet = new Set(saves.map((s) => s.pinId.toString()));

  const searchResults = await Promise.allSettled(
    seeds.map((seed) => pinDao.findSimilarForFeed(seed.id, seed.embedding, SIMILAR_PER_SEED))
  );

  const perSeedLists: string[][] = [];
  for (const res of searchResults) {
    if (res.status === 'fulfilled') {
      const filtered = (res.value as Array<{ _id: unknown; userId?: unknown }>)
        .filter((doc) => {
          const id = String(doc._id);
          const ownerId = doc.userId ? String(doc.userId) : '';
          // Exclude user's own pins and already-saved pins from recommendations only.
          return ownerId !== userId && !savedSet.has(id);
        })
        .map((doc) => String(doc._id));
      perSeedLists.push(filtered);
    } else {
      logger.error({ err: res.reason, userId }, 'Vector search failed for feed seed');
    }
  }

  if (perSeedLists.every((list) => list.length === 0)) {
    return null;
  }

  // Round-robin merge across seeds
  const similarIds: string[] = [];
  const seenSimilar = new Set<string>();
  const maxLen = Math.max(...perSeedLists.map((list) => list.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of perSeedLists) {
      const id = list[i];
      if (id && !seenSimilar.has(id)) {
        seenSimilar.add(id);
        similarIds.push(id);
      }
    }
  }

  // Latest portion MAY include the user's own and already-saved pins.
  const latestDocs = await pinDao.findFeed(FEED_CACHE_LIMIT);
  const latestIds = latestDocs.map((doc) => String(doc._id));

  const interleaved = interleaveFeedIds(similarIds, latestIds, FEED_CACHE_LIMIT);
  return interleaved.length > 0 ? interleaved : null;
};

const serveFromCachedList = async (cached: CachedFeed, startOffset: number) => {
  const pins: Array<Record<string, unknown>> = [];
  let offset = startOffset;

  // Advance by raw slice length so deleted pins never shift indices or repeat items.
  while (pins.length < FEED_PAGE_SIZE && offset < cached.ids.length) {
    const remainingNeeded = FEED_PAGE_SIZE - pins.length;
    const sliceIds = cached.ids.slice(offset, offset + remainingNeeded);
    offset += sliceIds.length;

    const docs = await pinDao.findByIds(sliceIds);
    const byId = new Map(docs.map((doc) => [String(doc._id), doc as Record<string, unknown>]));

    for (const id of sliceIds) {
      const doc = byId.get(id);
      if (doc) pins.push(doc);
    }
  }

  if (offset < cached.ids.length) {
    return { pins, nextCursor: `p:${cached.feedId}:${offset}` };
  }

  // Cached list exhausted: check if there are any latest pins outside the cached list.
  const tailProbe = await pinDao.findFeed(1, undefined, cached.ids);
  if (tailProbe.length === 0) {
    return { pins, nextCursor: null };
  }

  return { pins, nextCursor: `l:${cached.feedId}` };
};

export const feedService = {
  async getFeed(cursor?: string, userId?: string) {
    const parsed = parseFeedCursor(cursor);

    // Logged-out users or bare ObjectId fallback cursors always use the latest feed.
    if (!userId || parsed.type === 'latest') {
      return getLatestPage(parsed.type === 'latest' ? parsed.afterId : undefined);
    }

    // Tail continuation after cached personalised list ended.
    if (parsed.type === 'tail') {
      const cached = await feedStore.get(userId);
      const excludeIds = cached && cached.feedId === parsed.feedId ? cached.ids : undefined;
      const rows = await pinDao.findFeed(FEED_PAGE_SIZE + 1, parsed.afterId, excludeIds);
      const pins = rows.slice(0, FEED_PAGE_SIZE);
      const lastId = pins.at(-1)?._id;
      const nextCursor =
        rows.length > FEED_PAGE_SIZE && lastId
          ? `l:${parsed.feedId}:${String(lastId)}`
          : null;
      return { pins, nextCursor };
    }

    // Subsequent page of a specific cached personalised feed.
    if (parsed.type === 'personalised') {
      const cached = await feedStore.get(userId);
      // Never apply an old cursor to an expired or newly rebuilt list.
      if (!cached || cached.feedId !== parsed.feedId) {
        return getLatestPage();
      }
      return serveFromCachedList(cached, parsed.offset);
    }

    // First page (no cursor): reuse valid cached list (refreshing TTL) or build a new one.
    const existing = await feedStore.get(userId);
    if (existing && existing.ids.length > 0) {
      return serveFromCachedList(existing, 0);
    }

    try {
      const ids = await buildPersonalisedIds(userId);
      if (!ids || ids.length === 0) {
        return getLatestPage();
      }

      const cached: CachedFeed = {
        feedId: randomBytes(8).toString('hex'),
        ids,
      };
      await feedStore.set(userId, cached);
      return serveFromCachedList(cached, 0);
    } catch (error) {
      logger.error({ err: error, userId }, 'Personalised feed failed; falling back to latest');
      return getLatestPage();
    }
  },
};
