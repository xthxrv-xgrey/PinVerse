import { Schema, model, type InferSchemaType } from 'mongoose';

const boardPinSchema = new Schema(
  {
    boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true },
    pinId: { type: Schema.Types.ObjectId, ref: 'Pin', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

boardPinSchema.index({ boardId: 1, pinId: 1 }, { unique: true }); // no duplicate saves
boardPinSchema.index({ boardId: 1, _id: -1 }); // newest-first pagination
boardPinSchema.index({ userId: 1, pinId: 1 }); // has this user saved it?
boardPinSchema.index({ pinId: 1 }); // cleanup on pin delete

export type BoardPin = InferSchemaType<typeof boardPinSchema>;
export const BoardPinModel = model('BoardPin', boardPinSchema);
