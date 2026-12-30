import { Schema, model, type InferSchemaType } from 'mongoose';

const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

const pinViewSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  pinId: { type: Schema.Types.ObjectId, ref: 'Pin', required: true },
  viewedAt: { type: Date, required: true, default: Date.now },
});

pinViewSchema.index({ userId: 1, pinId: 1 }, { unique: true }); // unique per user and pin
pinViewSchema.index({ viewedAt: 1 }, { expireAfterSeconds: THIRTY_DAYS_SECONDS }); // TTL 30 days
pinViewSchema.index({ pinId: 1 }); // cleanup on pin delete

export type PinView = InferSchemaType<typeof pinViewSchema>;
export const PinViewModel = model('PinView', pinViewSchema);
