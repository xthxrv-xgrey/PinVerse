import { BoardPinModel } from '../models/board-pin.model.js';

type NewBoardPin = {
  userId: string;
  pinId: string;
  boardId: string;
};

export const pinDao = {
  create: (data: NewBoardPin) => BoardPinModel.create(data),
};
