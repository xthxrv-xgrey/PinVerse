import { UserModel } from '#features/user/models/user.model.js';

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
};
