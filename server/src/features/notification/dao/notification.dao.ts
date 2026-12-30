import { NotificationModel } from '../models/notification.model.js';
import { UserModel } from '#features/user/models/user.model.js';
import { PinModel } from '#features/pin/models/pin.model.js';

type ActorSummary = {
  _id: unknown;
  name: string;
  username: string;
  avatar: string;
};

type PinSummary = {
  _id: unknown;
  title: string;
  imageUrl: string;
};

export const notificationDao = {
  upsertLike: async (recipientId: string, actorId: string, pinId: string) => {
    await NotificationModel.updateOne(
      { actorId, pinId, type: 'like' },
      {
        $setOnInsert: {
          recipientId,
          actorId,
          pinId,
          type: 'like',
          commentId: null,
          readAt: null,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  },

  deleteLike: async (actorId: string, pinId: string) => {
    await NotificationModel.deleteOne({ actorId, pinId, type: 'like' });
  },

  createComment: async (
    recipientId: string,
    actorId: string,
    pinId: string,
    commentId: string
  ) => {
    await NotificationModel.create({
      recipientId,
      actorId,
      pinId,
      type: 'comment',
      commentId,
      readAt: null,
      createdAt: new Date(),
    });
  },

  deleteByComment: async (commentId: string) => {
    await NotificationModel.deleteMany({ commentId });
  },

  upsertFollow: async (recipientId: string, actorId: string) => {
    await NotificationModel.updateOne(
      { actorId, recipientId, type: 'follow' },
      {
        $setOnInsert: {
          recipientId,
          actorId,
          pinId: null,
          type: 'follow',
          commentId: null,
          readAt: null,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  },

  deleteFollow: async (recipientId: string, actorId: string) => {
    await NotificationModel.deleteOne({ actorId, recipientId, type: 'follow' });
  },

  findByRecipient: async (recipientId: string, limit: number, cursor?: string) => {
    const items = await NotificationModel.find({
      recipientId,
      ...(cursor ? { _id: { $lt: cursor } } : {}),
    })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const page = items.slice(0, limit);
    const nextCursor = items.length > limit ? page.at(-1)!._id.toString() : null;

    const actorIds = [...new Set(page.map((item) => item.actorId.toString()))];
    const pinIds = [
      ...new Set(page.map((item) => item.pinId?.toString()).filter((id): id is string => Boolean(id))),
    ];

    const [actors, pins] = await Promise.all([
      actorIds.length > 0
        ? UserModel.find({ _id: { $in: actorIds } })
            .select('_id name username avatar')
            .lean()
        : Promise.resolve([]),
      pinIds.length > 0
        ? PinModel.find({ _id: { $in: pinIds } })
            .select('_id title imageUrl')
            .lean()
        : Promise.resolve([]),
    ]);

    const actorMap = new Map<string, ActorSummary>(
      actors.map((a) => [
        a._id.toString(),
        { _id: a._id, name: a.name, username: a.username, avatar: a.avatar },
      ])
    );
    const pinMap = new Map<string, PinSummary>(
      pins.map((p) => [p._id.toString(), { _id: p._id, title: p.title, imageUrl: p.imageUrl }])
    );

    const notifications = page.map((item) => ({
      ...item,
      actor: actorMap.get(item.actorId.toString()) ?? null,
      pin: item.pinId ? (pinMap.get(item.pinId.toString()) ?? null) : null,
    }));

    return { notifications, nextCursor };
  },

  countUnread: (recipientId: string) =>
    NotificationModel.countDocuments({ recipientId, readAt: null }),

  markAllRead: async (recipientId: string) => {
    const result = await NotificationModel.updateMany(
      { recipientId, readAt: null },
      { $set: { readAt: new Date() } }
    );
    return result.modifiedCount;
  },

  markReadById: async (id: string, recipientId: string) => {
    const existing = await NotificationModel.findOne({ _id: id, recipientId })
      .select('_id readAt')
      .lean();
    if (!existing) return null;

    if (!existing.readAt) {
      const readAt = new Date();
      await NotificationModel.updateOne(
        { _id: id, recipientId, readAt: null },
        { $set: { readAt } }
      );
      return { _id: existing._id, readAt };
    }

    return { _id: existing._id, readAt: existing.readAt };
  },
};
