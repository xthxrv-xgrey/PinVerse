import { Schema, model, type InferSchemaType } from 'mongoose';

const likeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pinId: { type: Schema.Types.ObjectId, ref: 'Pin', required: true },
  },
  { timestamps: true }
);

likeSchema.index({ userId: 1, pinId: 1 }, { unique: true }); // one like per user per pin
likeSchema.index({ pinId: 1 }); // fast count & cleanup on pin delete

export type Like = InferSchemaType<typeof likeSchema>;
export const LikeModel = model('Like', likeSchema);
