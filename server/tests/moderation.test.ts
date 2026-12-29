import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import { Writable } from 'node:stream';
import { FinishReason } from '@google/genai';
import cloudinary from '#config/cloudinary.js';
import { ai } from '#config/gemini.js';
import ApiError from '#core/errors/ApiError.js';
import {
  moderateImage,
  MODERATION_REJECTED_MESSAGE,
} from '#core/services/moderation.service.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';
import { updateAvatar } from '#features/user/controllers/update-avatar.controller.js';
import { userDao } from '#features/user/dao/user.dao.js';

// Dummy 1x1 PNG buffer — never uses explicit imagery
const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

type MockGenerateContent = typeof ai.models.generateContent;

function mockGemini(impl: MockGenerateContent) {
  return mock.method(ai.models, 'generateContent', impl);
}

function mockCloudinaryUpload() {
  let called = false;
  const uploadMock = mock.method(
    cloudinary.uploader,
    'upload_stream',
    (_options: unknown, callback?: (err: unknown, result: unknown) => void) => {
      called = true;
      const stream = new Writable({
        write(_chunk, _enc, done) {
          done();
        },
        final(done) {
          callback?.(null, {
            secure_url: 'https://res.cloudinary.com/demo/image/upload/test.png',
            public_id: 'pinverse/pins/test',
            width: 100,
            height: 100,
          });
          done();
        },
      });
      return stream;
    }
  );
  return {
    get called() {
      return called;
    },
    uploadMock,
  };
}

function mockPinDb() {
  const createMock = mock.method(pinDao, 'create', async () => ({
    _id: '507f1f77bcf86cd799439011',
    userId: '507f1f77bcf86cd799439012',
    title: 'safe image',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/test.png',
    publicId: 'pinverse/pins/test',
    width: 100,
    height: 100,
  }));
  const setEmbeddingMock = mock.method(pinDao, 'setEmbedding', async () => ({}));
  const setFailedMock = mock.method(pinDao, 'setEmbeddingFailed', async () => ({}));
  return { createMock, setEmbeddingMock, setFailedMock };
}

function mockAvatarDb() {
  return mock.method(userDao, 'replaceAvatar', async () => ({
    _id: '507f1f77bcf86cd799439012',
    avatarPublicId: null,
  }));
}

function createFakeAvatarRequest(): Request {
  return {
    user: { _id: { toString: () => '507f1f77bcf86cd799439012' } },
    file: {
      buffer: SAMPLE_PNG,
      mimetype: 'image/png',
    },
  } as unknown as Request;
}

function createFakeResponse(): { res: Response; statusCode: () => number } {
  let code = 0;
  const res = {
    status(c: number) {
      code = c;
      return this;
    },
    json() {
      return this;
    },
  } as unknown as Response;
  return { res, statusCode: () => code };
}

describe('moderateImage', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('allows only when parsed.allowed is strictly true', async () => {
    mockGemini(async () => ({ text: JSON.stringify({ allowed: true, reason: 'safe landscape' }) }) as never);

    const result = await moderateImage(SAMPLE_PNG, 'image/png', 'sunny lake');
    assert.deepEqual(result, { allowed: true, reason: 'safe landscape' });
  });

  it('rejects when parsed.allowed is false', async () => {
    mockGemini(
      async () => ({ text: JSON.stringify({ allowed: false, reason: 'nudity detected' }) }) as never
    );

    const result = await moderateImage(SAMPLE_PNG, 'image/png', 'test');
    assert.deepEqual(result, { allowed: false, reason: 'nudity detected' });
  });

  it('fails closed when parsed.allowed is a truthy non-boolean', async () => {
    mockGemini(
      async () => ({ text: JSON.stringify({ allowed: 'true', reason: 'wrong type' }) }) as never
    );

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, 'invalid_response_shape');
  });

  it('fails closed on empty response', async () => {
    mockGemini(async () => ({ text: '' }) as never);

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, 'empty_response');
  });

  it('fails closed on invalid JSON', async () => {
    mockGemini(async () => ({ text: '{not valid json' }) as never);

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, 'invalid_json');
  });

  it('fails closed on safety block finishReason even if text says allowed', async () => {
    mockGemini(
      async () =>
        ({
          text: JSON.stringify({ allowed: true, reason: 'should be ignored' }),
          candidates: [{ finishReason: FinishReason.SAFETY }],
        }) as never
    );

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, `safety_block:${FinishReason.SAFETY}`);
  });

  it('fails closed on promptFeedback blockReason', async () => {
    mockGemini(
      async () =>
        ({
          text: JSON.stringify({ allowed: true, reason: 'should be ignored' }),
          promptFeedback: { blockReason: 'SAFETY' },
        }) as never
    );

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, 'safety_block:SAFETY');
  });

  it('fails closed on Gemini API error', async () => {
    mockGemini(async () => {
      throw new Error('503 Service Unavailable');
    });

    const result = await moderateImage(SAMPLE_PNG, 'image/png');
    assert.equal(result.allowed, false);
    assert.equal(result.reason, 'api_error');
  });
});

describe('pinService.create moderation enforcement', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('uploads to Cloudinary and saves to DB when allowed', async () => {
    mockGemini(async () => ({ text: JSON.stringify({ allowed: true, reason: 'safe' }) }) as never);
    // Avoid calling real Gemini embedding in the background during this test
    mock.method(ai.models, 'embedContent', async () => {
      throw new Error('skip embedding');
    });
    const upload = mockCloudinaryUpload();
    const db = mockPinDb();

    const pin = await pinService.create('507f1f77bcf86cd799439012', 'safe', SAMPLE_PNG, 'image/png');

    assert.equal(pin._id, '507f1f77bcf86cd799439011');
    assert.equal(upload.called, true);
    assert.equal(db.createMock.mock.callCount(), 1);
  });

  for (const scenario of [
    {
      name: 'rejected',
      gemini: async () => ({ text: JSON.stringify({ allowed: false, reason: 'explicit' }) }) as never,
    },
    {
      name: 'empty response',
      gemini: async () => ({ text: undefined }) as never,
    },
    {
      name: 'invalid JSON',
      gemini: async () => ({ text: 'not-json' }) as never,
    },
    {
      name: 'API error',
      gemini: async () => {
        throw new Error('Gemini unavailable');
      },
    },
  ]) {
    it(`throws 422 without calling Cloudinary or DB on ${scenario.name}`, async () => {
      mockGemini(scenario.gemini);
      const upload = mockCloudinaryUpload();
      const db = mockPinDb();

      await assert.rejects(
        () => pinService.create('507f1f77bcf86cd799439012', 'title', SAMPLE_PNG, 'image/png'),
        (error: unknown) => {
          assert.ok(error instanceof ApiError);
          assert.equal(error.statusCode, 422);
          assert.equal(error.message, MODERATION_REJECTED_MESSAGE);
          return true;
        }
      );

      assert.equal(upload.called, false);
      assert.equal(db.createMock.mock.callCount(), 0);
    });
  }
});

describe('updateAvatar moderation enforcement', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('uploads avatar and updates DB when allowed', async () => {
    mockGemini(async () => ({ text: JSON.stringify({ allowed: true, reason: 'safe selfie' }) }) as never);
    const upload = mockCloudinaryUpload();
    const replaceMock = mockAvatarDb();
    const { res, statusCode } = createFakeResponse();

    await updateAvatar(createFakeAvatarRequest(), res);

    assert.equal(statusCode(), 200);
    assert.equal(upload.called, true);
    assert.equal(replaceMock.mock.callCount(), 1);
  });

  it('throws 422 without calling Cloudinary or DB when rejected', async () => {
    mockGemini(
      async () => ({ text: JSON.stringify({ allowed: false, reason: 'nudity' }) }) as never
    );
    const upload = mockCloudinaryUpload();
    const replaceMock = mockAvatarDb();
    const { res } = createFakeResponse();

    await assert.rejects(
      () => updateAvatar(createFakeAvatarRequest(), res),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.statusCode, 422);
        assert.equal(error.message, MODERATION_REJECTED_MESSAGE);
        return true;
      }
    );

    assert.equal(upload.called, false);
    assert.equal(replaceMock.mock.callCount(), 0);
  });
});
