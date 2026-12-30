import { Schema, model, type InferSchemaType } from 'mongoose';

const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

const notificationSchema = new Schema({
  recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  pinId: { type: Schema.Types.ObjectId, ref: 'Pin', default: null },
  type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
  commentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
  readAt: { type: Date, default: null },
  createdAt: { type: Date, required: true, default: Date.now },
});

// Auto-delete after 30 days.
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: THIRTY_DAYS_SECONDS });
// At most one like notification per actor and pin (kept unchanged for existing production index).
notificationSchema.index(
  { actorId: 1, pinId: 1, type: 1 },
  { unique: true, partialFilterExpression: { type: 'like' } }
);
// At most one follow notification per actor and recipient (distinct key pattern, safe to add online).
notificationSchema.index(
  { actorId: 1, recipientId: 1, type: 1 },
  { unique: true, partialFilterExpression: { type: 'follow' } }
);
// Paginated inbox & unread badge count.
notificationSchema.index({ recipientId: 1, _id: -1 });
notificationSchema.index({ recipientId: 1, readAt: 1 });
// Cleanup on pin or comment delete.
notificationSchema.index({ pinId: 1 });
notificationSchema.index({ commentId: 1 });

export type Notification = InferSchemaType<typeof notificationSchema>;
export const NotificationModel = model('Notification', notificationSchema);
