import logger from '#config/logger.js';
import ApiError from '#core/errors/ApiError.js';
import { uploadImage, deleteImage } from '#core/services/storage.service.js';
import { assertImageAllowed } from '#core/services/moderation.service.js';
import { embedPin, embedQuery, embedSearchImage } from '#core/services/embedding.service.js';
import { pinDao } from '../dao/pin.dao.js';
import { likeDao } from '../dao/like.dao.js';
import { pinViewDao } from '../dao/pin-view.dao.js';
import { notificationService } from '#features/notification/services/notification.service.js';
import { generateImageTitle } from '#core/services/title.service.js';

const PAGE_SIZE = 20;
const MAX_EMBEDDING_ATTEMPTS = 3;
const STALE_PENDING_MS = 5 * 60 * 1000;

// runs in the background; never throws
const indexPin = async (id: string, publicId: string, title: string) => {
  try {
    await pinDao.setEmbedding(id, await embedPin(publicId, title));
  } catch (error) {
    logger.error({ err: error, pinId: id }, 'Embedding failed for pin');
    await pinDao.setEmbeddingFailed(id).catch((updateError) => {
      logger.error({ err: updateError, pinId: id }, 'Failed to mark pin embedding as failed');
    });
  }
};

export const pinService = {
  async create(userId: string, title: string, buffer: Buffer, mimeType: string) {
    await assertImageAllowed(buffer, mimeType, title);
    const image = await uploadImage(buffer);
    let pin;
    try {
      pin = await pinDao.create({ userId, title, ...image });
    } catch (error) {
      await deleteImage(image.publicId);
      throw error;
    }
    void indexPin(String(pin._id), image.publicId, title);
    const safePin = typeof pin.toObject === 'function' ? pin.toObject() : { ...pin };
    delete (safePin as { publicId?: string }).publicId;
    return safePin;
  },

  async getById(id: string, viewerId?: string) {
    const pin = await pinDao.findById(id);
    if (!pin) throw new ApiError(404, 'Pin not found');

    const [likeCount, likedByMe] = await Promise.all([
      likeDao.countByPin(id),
      viewerId ? likeDao.exists(viewerId, id) : Promise.resolve(false),
    ]);

    return { ...pin, likeCount, likedByMe };
  },

  async like(id: string, userId: string) {
    const ownerId = await pinDao.findOwnerId(id);
    if (!ownerId) throw new ApiError(404, 'Pin not found');

    await likeDao.add(userId, id);
    await notificationService.notifyLike(ownerId, userId, id);
    const likeCount = await likeDao.countByPin(id);
    return { likeCount, likedByMe: true };
  },

  async unlike(id: string, userId: string) {
    await likeDao.remove(userId, id);
    await notificationService.removeLikeNotification(userId, id);
    const likeCount = await likeDao.countByPin(id);
    return { likeCount, likedByMe: false };
  },

  async recordView(id: string, userId: string) {
    const exists = await pinDao.exists(id);
    if (!exists) throw new ApiError(404, 'Pin not found');

    await pinViewDao.record(userId, id);
  },

  async feed(cursor?: string) {
    const rows = await pinDao.findFeed(PAGE_SIZE + 1, cursor);
    const pins = rows.slice(0, PAGE_SIZE);
    const nextCursor = rows.length > PAGE_SIZE ? String(pins.at(-1)!._id) : null;
    return { pins, nextCursor };
  },

  async generateTitle(buffer: Buffer, mimeType: string) {
    return generateImageTitle(buffer, mimeType);
  },

  async similar(id: string) {
    const pin = await pinDao.findEmbedding(id);
    if (!pin) throw new ApiError(404, 'Pin not found');
    if (!pin.embedding?.length) return []; // still pending or failed
    return pinDao.findSimilar(id, pin.embedding, 30);
  },

  async search(query: string) {
    return pinDao.search(await embedQuery(query));
  },

  async searchByImage(buffer: Buffer, mimeType: string) {
    const embedding = await embedSearchImage(buffer, mimeType);
    return pinDao.searchByImage(embedding);
  },

  async remove(id: string, userId: string) {
    const pin = await pinDao.deleteOwned(id, userId);
    if (!pin) throw new ApiError(404, 'Pin not found');

    try {
      await deleteImage(pin.publicId);
    } catch (error) {
      logger.error({ err: error, pinId: id, publicId: pin.publicId }, 'Failed to delete pin image');
    }
  },

  async retryIncompleteEmbeddings() {
    try {
      const staleBefore = new Date(Date.now() - STALE_PENDING_MS);
      const pins = await pinDao.findRetryableEmbeddings(staleBefore, MAX_EMBEDDING_ATTEMPTS);
      if (pins.length === 0) return;

      logger.info({ count: pins.length }, 'Retrying incomplete pin embeddings at startup');
      for (const pin of pins) {
        await indexPin(String(pin._id), pin.publicId, pin.title ?? '');
      }
    } catch (error) {
      logger.error({ err: error }, 'Startup embedding retry sweep failed');
    }
  },
};
