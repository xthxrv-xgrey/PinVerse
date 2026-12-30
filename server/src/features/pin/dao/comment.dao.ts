import { CommentModel } from '../models/comment.model.js';
import { UserModel } from '#features/user/models/user.model.js';

type NewComment = {
  userId: string;
  pinId: string;
  text: string;
};

type AuthorSummary = {
  _id: unknown;
  name: string;
  username: string;
  avatar: string;
};

export const commentDao = {
  create: async (data: NewComment) => {
    const comment = await CommentModel.create(data);
    const author = await UserModel.findById(data.userId)
      .select('_id name username avatar')
      .lean();

    const obj = typeof comment.toObject === 'function' ? comment.toObject() : comment;
    return {
      ...obj,
      author: author
        ? {
            _id: author._id,
            name: author.name,
            username: author.username,
            avatar: author.avatar,
          }
        : null,
    };
  },

  findById: (commentId: string) => CommentModel.findById(commentId).lean(),

  findByPin: async (pinId: string, limit: number, cursor?: string) => {
    const items = await CommentModel.find({
      pinId,
      ...(cursor ? { _id: { $lt: cursor } } : {}),
    })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const page = items.slice(0, limit);
    const nextCursor = items.length > limit ? page.at(-1)!._id.toString() : null;

    const userIds = [...new Set(page.map((item) => item.userId.toString()))];
    const authors =
      userIds.length > 0
        ? await UserModel.find({ _id: { $in: userIds } })
            .select('_id name username avatar')
            .lean()
        : [];

    const authorMap = new Map<string, AuthorSummary>(
      authors.map((a) => [
        a._id.toString(),
        {
          _id: a._id,
          name: a.name,
          username: a.username,
          avatar: a.avatar,
        },
      ])
    );

    const comments = page.map((item) => ({
      ...item,
      author: authorMap.get(item.userId.toString()) ?? null,
    }));

    return { comments, nextCursor };
  },

  deleteById: (commentId: string) => CommentModel.deleteOne({ _id: commentId }),
};
