import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import cloudinary from '#config/cloudinary.js';
import { ai } from '#config/gemini.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';

describe('pinService.retryIncompleteEmbeddings', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('retries failed and stale pending pins up to max attempts', async () => {
    const findMock = mock.method(pinDao, 'findRetryableEmbeddings', async () => [
      { _id: '507f1f77bcf86cd799439011', publicId: 'pinverse/pins/a', title: 'pin a' },
    ]);
    mock.method(cloudinary, 'url', () => 'https://example.com/a.jpg');
    mock.method(globalThis, 'fetch', async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
    mock.method(ai.models, 'embedContent', async () => ({
      embeddings: [{ values: [0.1, 0.2, 0.3] }],
    }) as never);
    const setEmbeddingMock = mock.method(pinDao, 'setEmbedding', async () => ({}));

    await pinService.retryIncompleteEmbeddings();

    assert.equal(findMock.mock.callCount(), 1);
    assert.equal(findMock.mock.calls[0]?.arguments[1], 3);
    assert.equal(setEmbeddingMock.mock.callCount(), 1);
    assert.equal(setEmbeddingMock.mock.calls[0]?.arguments[0], '507f1f77bcf86cd799439011');
  });

  it('does not throw when findRetryableEmbeddings fails', async () => {
    mock.method(pinDao, 'findRetryableEmbeddings', async () => {
      throw new Error('DB error');
    });

    await assert.doesNotReject(() => pinService.retryIncompleteEmbeddings());
  });
});
