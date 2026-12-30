import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import { FinishReason } from '@google/genai';
import { ai } from '#config/gemini.js';
import ApiError from '#core/errors/ApiError.js';
import {
  moderateText,
  TEXT_MODERATION_REJECTED_MESSAGE,
} from '#core/services/moderation.service.js';
import { updateProfile } from '#features/user/controllers/update-profile.controller.js';
import { userDao } from '#features/user/dao/user.dao.js';
import { createBoard } from '#features/board/controllers/create-board.controller.js';
import { updateBoard } from '#features/board/controllers/update-board.controller.js';
import { boardDao } from '#features/board/dao/board.dao.js';

type MockGenerateContent = typeof ai.models.generateContent;

function mockGemini(impl: MockGenerateContent) {
  return mock.method(ai.models, 'generateContent', impl);
}

function createFakeResponse(): Response {
  const res = {
    status() {
      return this;
    },
    json() {
      return this;
    },
  };
  return res as unknown as Response;
}

describe('moderateText', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('skips Gemini when all fields are empty or whitespace', async () => {
    const geminiMock = mockGemini(async () => ({ text: '{"allowed":true}' }) as never);
    const result = await moderateText({ name: '   ', bio: '' });
    assert.equal(result.allowed, true);
    assert.equal(geminiMock.mock.callCount(), 0);
  });

  it('allows when parsed.allowed is strictly true', async () => {
    mockGemini(async () => ({ text: '{"allowed":true,"reason":"safe"}' }) as never);
    const result = await moderateText({ name: 'Alice', bio: 'Photography lover' });
    assert.equal(result.allowed, true);
  });

  it('fails closed on false, invalid JSON, safety block, and API error', async () => {
    mockGemini(async () => ({ text: '{"allowed":false,"reason":"slur"}' }) as never);
    assert.equal((await moderateText({ name: 'bad' })).allowed, false);

    mock.restoreAll();
    mockGemini(async () => ({ text: 'not-json' }) as never);
    assert.equal((await moderateText({ name: 'bad' })).allowed, false);

    mock.restoreAll();
    mockGemini(
      async () =>
        ({
          candidates: [{ finishReason: FinishReason.SAFETY }],
          text: '{"allowed":true}',
        }) as never
    );
    assert.equal((await moderateText({ name: 'bad' })).allowed, false);

    mock.restoreAll();
    mockGemini(async () => {
      throw new Error('503');
    });
    assert.equal((await moderateText({ name: 'bad' })).allowed, false);
  });
});

describe('text moderation in controllers', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('updateProfile only moderates changed fields in a single Gemini call', async () => {
    const geminiMock = mockGemini(async () => ({ text: '{"allowed":true}' }) as never);
    mock.method(userDao, 'updateProfile', async () => ({
      _id: '507f1f77bcf86cd799439012',
      name: 'New Name',
      username: 'alice_1',
      bio: 'Old bio',
      avatar: '',
    }));

    const req = {
      user: {
        _id: { toString: () => '507f1f77bcf86cd799439012' },
        name: 'Old Name',
        username: 'alice_1',
        bio: 'Old bio',
      },
      body: { name: 'New Name', bio: 'Old bio' },
    } as unknown as Request;

    await updateProfile(req, createFakeResponse());

    assert.equal(geminiMock.mock.callCount(), 1);
    const sentPrompt = JSON.stringify(geminiMock.mock.calls[0]?.arguments[0]);
    assert.ok(sentPrompt.includes('New Name'));
    assert.ok(!sentPrompt.includes('Old bio'));
  });

  it('updateProfile skips Gemini when submitted values match existing values', async () => {
    const geminiMock = mockGemini(async () => ({ text: '{"allowed":true}' }) as never);
    mock.method(userDao, 'updateProfile', async () => ({
      _id: '507f1f77bcf86cd799439012',
      name: 'Alice',
      username: 'alice_1',
      bio: 'Old bio',
      avatar: '',
    }));

    const req = {
      user: {
        _id: { toString: () => '507f1f77bcf86cd799439012' },
        name: 'Alice',
        username: 'alice_1',
        bio: 'Old bio',
      },
      body: { name: 'Alice', bio: 'Old bio' },
    } as unknown as Request;

    await updateProfile(req, createFakeResponse());
    assert.equal(geminiMock.mock.callCount(), 0);
  });

  it('createBoard rejects with 422 when moderation fails', async () => {
    mockGemini(async () => ({ text: '{"allowed":false,"reason":"harassment"}' }) as never);
    const createMock = mock.method(boardDao, 'create', async () => ({}));

    const req = {
      user: { _id: { toString: () => '507f1f77bcf86cd799439012' } },
      body: { name: 'Bad Board', description: 'desc' },
    } as unknown as Request;

    await assert.rejects(
      () => createBoard(req, createFakeResponse()),
      (err: unknown) =>
        err instanceof ApiError &&
        err.statusCode === 422 &&
        err.message === TEXT_MODERATION_REJECTED_MESSAGE
    );
    assert.equal(createMock.mock.callCount(), 0);
  });

  it('updateBoard skips Gemini when only isPrivate changes', async () => {
    const geminiMock = mockGemini(async () => ({ text: '{"allowed":true}' }) as never);
    mock.method(boardDao, 'findOwnedById', async () => ({
      _id: '507f1f77bcf86cd799439013',
      name: 'Design',
      description: 'UI inspiration',
      isPrivate: false,
    }));
    mock.method(boardDao, 'update', async () => ({
      _id: '507f1f77bcf86cd799439013',
      name: 'Design',
      description: 'UI inspiration',
      isPrivate: true,
    }));

    const req = {
      user: { _id: { toString: () => '507f1f77bcf86cd799439012' } },
      params: { boardId: '507f1f77bcf86cd799439013' },
      body: { isPrivate: true },
    } as unknown as Request;

    await updateBoard(req, createFakeResponse());
    assert.equal(geminiMock.mock.callCount(), 0);
  });
});
