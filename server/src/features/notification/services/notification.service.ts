import ApiError from '#core/errors/ApiError.js';
import logger from '#config/logger.js';
import { notificationDao } from '../dao/notification.dao.js';

const PAGE_SIZE = 20;

export const notificationService = {
  // Best-effort: notification failures must never fail the like or comment.
  async notifyLike(recipientId: string, actorId: string, pinId: string) {
    if (recipientId === actorId) return;
    try {
      await notificationDao.upsertLike(recipientId, actorId, pinId);
    } catch (error) {
      logger.error({ err: error, recipientId, actorId, pinId }, 'Failed to create like notification');
    }
  },

  async removeLikeNotification(actorId: string, pinId: string) {
    try {
      await notificationDao.deleteLike(actorId, pinId);
    } catch (error) {
      logger.error({ err: error, actorId, pinId }, 'Failed to remove like notification');
    }
  },

  async notifyComment(recipientId: string, actorId: string, pinId: string, commentId: string) {
    if (recipientId === actorId) return;
    try {
      await notificationDao.createComment(recipientId, actorId, pinId, commentId);
    } catch (error) {
      logger.error(
        { err: error, recipientId, actorId, pinId, commentId },
        'Failed to create comment notification'
      );
    }
  },

  async removeCommentNotification(commentId: string) {
    try {
      await notificationDao.deleteByComment(commentId);
    } catch (error) {
      logger.error({ err: error, commentId }, 'Failed to remove comment notification');
    }
  },

  async notifyFollow(recipientId: string, actorId: string) {
    if (recipientId === actorId) return;
    try {
      await notificationDao.upsertFollow(recipientId, actorId);
    } catch (error) {
      logger.error({ err: error, recipientId, actorId }, 'Failed to create follow notification');
    }
  },

  async removeFollowNotification(recipientId: string, actorId: string) {
    try {
      await notificationDao.deleteFollow(recipientId, actorId);
    } catch (error) {
      logger.error({ err: error, recipientId, actorId }, 'Failed to remove follow notification');
    }
  },

  list(recipientId: string, cursor?: string) {
    return notificationDao.findByRecipient(recipientId, PAGE_SIZE, cursor);
  },

  async unreadCount(recipientId: string) {
    const count = await notificationDao.countUnread(recipientId);
    return { count };
  },

  async markAllRead(recipientId: string) {
    await notificationDao.markAllRead(recipientId);
    return { count: 0 };
  },

  async markRead(id: string, recipientId: string) {
    const notification = await notificationDao.markReadById(id, recipientId);
    if (!notification) throw new ApiError(404, 'Notification not found');
    return notification;
  },
};
