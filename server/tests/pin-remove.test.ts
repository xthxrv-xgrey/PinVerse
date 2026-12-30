import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import cloudinary from '#config/cloudinary.js';
import { pinDao } from '#features/pin/dao/pin.dao.js';
import { pinService } from '#features/pin/services/pin.service.js';

describe('pinService.remove', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('succeeds even when Cloudinary deleteImage fails after DB delete', async () => {
    mock.method(pinDao, 'deleteOwned', async () => ({
      _id: '507f1f77bcf86cd799439011',
      publicId: 'pinverse/pins/test',
    }));
    const destroyMock = mock.method(cloudinary.uploader, 'destroy', async () => {
      throw new Error('Cloudinary unavailable');
    });

    await assert.doesNotReject(() =>
      pinService.remove('507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012')
    );
    assert.equal(destroyMock.mock.callCount(), 1);
  });
});
