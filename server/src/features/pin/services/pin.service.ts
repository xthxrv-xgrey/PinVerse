import { isValidObjectId } from 'mongoose';
import ApiError from '#core/errors/ApiError.js';
import { uploadImage, deleteImage } from '#core/services/storage.service.js';
import { embedPin, embedQuery } from '#core/services/embedding.service.js';
import { pinDao } from '../dao/pin.dao.js';

const PAGE_SIZE = 20;

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw new ApiError(400, 'Invalid id');
};

// runs in the background; never throws
const indexPin = async (id: string, publicId: string, title: string) => {
  try {
    await pinDao.setEmbedding(id, await embedPin(publicId, title));
  } catch (error) {
    console.error(`Embedding failed for pin ${id}`, error);
    await pinDao.setEmbeddingFailed(id).catch(console.error);
  }
};

export const pinService = {
  async create(userId: string, title: string, buffer: Buffer) {
    const image = await uploadImage(buffer);
    let pin;
    try {
      pin = await pinDao.create({ userId, title, ...image });
    } catch (error) {
      await deleteImage(image.publicId);
      throw error;
    }
    void indexPin(String(pin._id), image.publicId, title);
    return pin;
  },

  async getById(id: string) {
    assertId(id);
    const pin = await pinDao.findById(id);
    if (!pin) throw new ApiError(404, 'Pin not found');
    return pin;
  },

  async feed(cursor?: string) {
    if (cursor) assertId(cursor);
    const rows = await pinDao.findFeed(PAGE_SIZE + 1, cursor);
    const pins = rows.slice(0, PAGE_SIZE);
    const nextCursor = rows.length > PAGE_SIZE ? String(pins.at(-1)!._id) : null;
    return { pins, nextCursor };
  },

  async similar(id: string) {
    assertId(id);
    const pin = await pinDao.findEmbedding(id);
    if (!pin) throw new ApiError(404, 'Pin not found');
    if (!pin.embedding?.length) return []; // still pending or failed
    return pinDao.findSimilar(id, pin.embedding, 12);
  },

  async search(query: string) {
    return pinDao.search(await embedQuery(query));
  },

  async remove(id: string, userId: string) {
    assertId(id);
    const pin = await pinDao.deleteOwned(id, userId);
    if (!pin) throw new ApiError(404, 'Pin not found');
    await deleteImage(pin.publicId);
  },
};
