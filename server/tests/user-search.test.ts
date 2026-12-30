import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { UserModel } from '#features/user/models/user.model.js';
import { userDao } from '#features/user/dao/user.dao.js';
import {
  searchUsersQuerySchema,
  updateProfileSchema,
} from '#features/user/schemas/user.schema.js';

describe('username search & reserved usernames', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('reserves "search" as a username', () => {
    const result = updateProfileSchema.safeParse({ username: 'search' });
    assert.equal(result.success, false);
  });

  it('accepts 1-character search queries and rejects empty queries', () => {
    assert.equal(searchUsersQuerySchema.safeParse({ q: '' }).success, false);
    assert.equal(searchUsersQuerySchema.safeParse({ q: '   ' }).success, false);
    const single = searchUsersQuerySchema.safeParse({ q: ' A ' });
    assert.equal(single.success, true);
    if (single.success) assert.equal(single.data.q, 'a');
  });

  it('escapes regex characters, uses prefix anchor, limits to 10, and projects only name, username, avatar', async () => {
    let capturedFilter: Record<string, unknown> | undefined;
    let capturedLimit: number | undefined;
    let capturedSelect: string | undefined;

    const chain = {
      sort: () => chain,
      limit: (n: number) => {
        capturedLimit = n;
        return chain;
      },
      select: (s: string) => {
        capturedSelect = s;
        return chain;
      },
      lean: async () => [{ name: 'Alice', username: 'a.b+c', avatar: '' }],
    };

    mock.method(UserModel, 'find', (filter: Record<string, unknown>) => {
      capturedFilter = filter;
      return chain as unknown as ReturnType<typeof UserModel.find>;
    });

    const users = await userDao.searchByUsernamePrefix('a.b+c*?(test)');
    assert.equal(users.length, 1);
    assert.deepEqual(capturedFilter, {
      username: { $regex: '^a\\.b\\+c\\*\\?\\(test\\)' },
    });
    assert.equal(capturedLimit, 10);
    assert.equal(capturedSelect, 'name username avatar -_id');
  });
});
