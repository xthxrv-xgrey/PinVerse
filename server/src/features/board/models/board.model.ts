import { Schema, model, type InferSchemaType } from 'mongoose';

const boardSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 50 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    isPrivate: { type: Boolean, default: false },
    pinCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// one board per name per user, case-insensitive
boardSchema.index(
  { userId: 1, name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

export type Board = InferSchemaType<typeof boardSchema>;
export const BoardModel = model('Board', boardSchema);
