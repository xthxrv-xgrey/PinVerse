import type { Request, Response } from 'express';
import logger from '#config/logger.js';
import ApiError from '#core/errors/ApiError.js';
import { uploadImage, deleteImage } from '#core/services/storage.service.js';
import { assertImageAllowed } from '#core/services/moderation.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';

export const updateAvatar = async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError(400, 'Image is required');

  await assertImageAllowed(req.file.buffer, req.file.mimetype);

  const image = await uploadImage(req.file.buffer, 'pinverse/avatars');

  let previous;
  try {
    previous = await userDao.replaceAvatar(
      req.user!._id.toString(),
      image.imageUrl,
      image.publicId
    );
    if (!previous) throw new ApiError(404, 'User not found');
  } catch (error) {
    await deleteImage(image.publicId).catch((cleanupError) => {
      (req.log ?? logger).error(
        { err: cleanupError, publicId: image.publicId },
        'Failed to roll back uploaded avatar'
      );
    });
    throw error;
  }

  // Google avatars have no publicId, so there's nothing to delete
  if (previous.avatarPublicId) {
    await deleteImage(previous.avatarPublicId).catch((cleanupError) => {
      (req.log ?? logger).error(
        { err: cleanupError, publicId: previous.avatarPublicId },
        'Failed to delete previous avatar'
      );
    });
  }

  sendResponse(res, 200, { avatar: image.imageUrl }, 'Avatar updated successfully');
};
