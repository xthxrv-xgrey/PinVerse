import type { Request, Response } from 'express';
import { pinService } from '../services/pin.service.js';
import { sendResponse } from '#utils/response/sendResponse.util.js';

export const deletePin = async (req: Request, res: Response) => {
  await pinService.remove(String(req.params.id), req.user!._id.toString());

  sendResponse(res, 204, null, 'Pin deleted successfully');
};
