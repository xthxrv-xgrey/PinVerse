import { UserModel } from '#features/user/models/user.model.js';
import type { UpdateProfileInput } from '../schemas/user.schema.js';

interface CreateGoogleUserDTO {
  fullname: string;
  username: string;
  email: string;
  googleId: string;
  picture: string;
}

export const userDao = {
  /**
   * Find user by id
   */
  findById: async (id: string) => await UserModel.findById(id),

  /**
   * Find user by email
   */
  findByEmail: async (email: string) => await UserModel.findOne({ email }),

  /**
   * Find user by username from public profile
   */
  findPublicProfile: (username: string) =>
    UserModel.findOne({ username }).select('_id name username avatar bio followListsPrivate').lean(),

  /**
   * Prefix search on username using the unique username index.
   * Returns only name, username, and avatar (max 10).
   */
  searchByUsernamePrefix: (query: string, limit = 10) => {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return UserModel.find({ username: { $regex: `^${escaped}` } })
      .sort({ username: 1 })
      .limit(limit)
      .select('name username avatar -_id')
      .lean();
  },

  /**
   * Create a new Google authenticated user
   */
  createGoogleUser: async (data: CreateGoogleUserDTO) =>
    await UserModel.create({
      name: data.fullname,
      username: data.username,
      email: data.email,
      googleId: data.googleId,
      avatar: data.picture,
    }),

  updateProfile: (userId: string, data: UpdateProfileInput) =>
    UserModel.findByIdAndUpdate(
      userId,
      { $set: data },
      { returnDocument: 'after', runValidators: true }
    )
      .select('_id name username avatar bio followListsPrivate')
      .lean(),

  findSummariesByIds: (ids: string[]) =>
    ids.length > 0
      ? UserModel.find({ _id: { $in: ids } })
          .select('_id name username avatar')
          .lean()
      : Promise.resolve([]),

  // returns the user as it was BEFORE the update, to get the old image id
  replaceAvatar: (userId: string, avatar: string, avatarPublicId: string) =>
    UserModel.findByIdAndUpdate(userId, { $set: { avatar, avatarPublicId } })
      .select('+avatarPublicId')
      .lean(),
};
