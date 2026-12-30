import SessionModel from '#features/auth/models/session.model.js';

interface NewSession {
  _id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export const sessionDao = {
  /**
   * Find session by id
   */
  findById: async (id: string) => await SessionModel.findById(id),

  /**
   * Create a new session
   */
  create: async (data: NewSession) => await SessionModel.create(data),

  /**
   * Rotate session
   */
  rotate: async (
    id: string,
    oldHash: string,
    newHash: string,
    expiresAt: Date,
    graceUntil: Date
  ) =>
    SessionModel.findOneAndUpdate(
      { _id: id, refreshTokenHash: oldHash, expiresAt: { $gt: new Date() } },
      {
        refreshTokenHash: newHash,
        previousRefreshTokenHash: oldHash,
        previousTokenExpiresAt: graceUntil,
        expiresAt,
      },
      { returnDocument: 'after' }
    ),

  /**
   * Find session matching a recently rotated token still within the grace window
   */
  findWithinGrace: async (id: string, oldHash: string) =>
    SessionModel.findOne({
      _id: id,
      previousRefreshTokenHash: oldHash,
      previousTokenExpiresAt: { $gt: new Date() },
      expiresAt: { $gt: new Date() },
    }),

  /**
   * Delete session by id
   */
  deleteById: async (id: string) => await SessionModel.deleteOne({ _id: id }),

  /**
   * Delete all sessions by user id
   */
  deleteAllByUserId: async (userId: string) => await SessionModel.deleteMany({ userId }),
};
