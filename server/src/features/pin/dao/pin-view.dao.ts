import { PinViewModel } from '../models/pin-view.model.js';

export const pinViewDao = {
  record: async (userId: string, pinId: string) => {
    await PinViewModel.updateOne(
      { userId, pinId },
      { $set: { viewedAt: new Date() } },
      { upsert: true }
    );
  },
};
