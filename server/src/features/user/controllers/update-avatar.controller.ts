import type { Request, Response } from 'express';
import ApiError from '#core/errors/ApiError.js';
import { uploadImage, deleteImage } from '#core/services/storage.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { userDao } from '../dao/user.dao.js';

export const updateAvatar = async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError(400, 'Image is required');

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
    await deleteImage(image.publicId).catch(console.error);
    throw error;
  }

  // Google avatars have no publicId, so there's nothing to delete
  if (previous.avatarPublicId) {
    await deleteImage(previous.avatarPublicId).catch(console.error);
  }

  sendResponse(res, 200, { avatar: image.imageUrl }, 'Avatar updated successfully');
};
