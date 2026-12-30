import ApiError from '#core/errors/ApiError.js';
import { assertTextAllowed } from '#core/services/moderation.service.js';
import { pinDao } from '../dao/pin.dao.js';
import { commentDao } from '../dao/comment.dao.js';
import { notificationService } from '#features/notification/services/notification.service.js';

const PAGE_SIZE = 20;

export const commentService = {
  async list(pinId: string, cursor?: string) {
    const exists = await pinDao.exists(pinId);
    if (!exists) throw new ApiError(404, 'Pin not found');

    return commentDao.findByPin(pinId, PAGE_SIZE, cursor);
  },

  async create(pinId: string, userId: string, text: string) {
    const ownerId = await pinDao.findOwnerId(pinId);
    if (!ownerId) throw new ApiError(404, 'Pin not found');

    await assertTextAllowed({ comment: text });

    const comment = await commentDao.create({ pinId, userId, text });
    await notificationService.notifyComment(ownerId, userId, pinId, String(comment._id));
    return comment;
  },

  async remove(pinId: string, commentId: string, userId: string) {
    const [pin, comment] = await Promise.all([
      pinDao.findById(pinId),
      commentDao.findById(commentId),
    ]);

    if (!pin) throw new ApiError(404, 'Pin not found');
    if (!comment || comment.pinId.toString() !== pinId) {
      throw new ApiError(404, 'Comment not found');
    }

    const isCommentAuthor = comment.userId.toString() === userId;
    const isPinOwner = pin.userId.toString() === userId;

    if (!isCommentAuthor && !isPinOwner) {
      throw new ApiError(403, 'You are not allowed to delete this comment');
    }

    await commentDao.deleteById(commentId);
    await notificationService.removeCommentNotification(commentId);
  },
};
