import { PinModel } from '../models/pin.model.js';

type NewPin = {
  userId: string;
  title: string;
  description: string;
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
};

export const pinDao = {
  create: (data: NewPin) => PinModel.create(data),
  findById: (id: string) => PinModel.findById(id).lean(),
  findFeed: (limit: number, cursor?: string) =>
    PinModel.find(cursor ? { _id: { $lt: cursor } } : {})
      .sort({ _id: -1 })
      .limit(limit)
      .lean(),
  deleteOwned: (id: string, userId: string) => PinModel.findOneAndDelete({ _id: id, userId }),
};
