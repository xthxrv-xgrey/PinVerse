import { Schema, model, type InferSchemaType } from 'mongoose';

const pinSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, trim: true, maxlength: 100, default: '' },
    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true, select: false },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    embedding: { type: [Number], select: false, default: undefined },
    embeddingStatus: {
      type: String,
      enum: ['pending', 'ready', 'failed'],
      default: 'pending',
    },
    embeddingAttempts: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

export type Pin = InferSchemaType<typeof pinSchema>;
export const PinModel = model('Pin', pinSchema);
