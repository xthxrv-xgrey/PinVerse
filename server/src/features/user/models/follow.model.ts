import { Schema, model, type InferSchemaType } from 'mongoose';

const followSchema = new Schema(
  {
    followerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    followingId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

followSchema.index({ followerId: 1, followingId: 1 }, { unique: true }); // one follow per pair & fast followingCount
followSchema.index({ followingId: 1 }); // fast followerCount

export type Follow = InferSchemaType<typeof followSchema>;
export const FollowModel = model('Follow', followSchema);
