import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const sessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    refreshTokenHash: {
      type: String,
      default: null,
    },

    previousRefreshTokenHash: {
      type: String,
      default: null,
    },

    previousTokenExpiresAt: {
      type: Date,
      default: null,
    },

    userAgent: {
      type: String,
      default: '',
    },

    ipAddress: {
      type: String,
      default: '',
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type Session = InferSchemaType<typeof sessionSchema>;
export type SessionDocument = HydratedDocument<Session>;

const SessionModel = model('Session', sessionSchema);

export default SessionModel;
