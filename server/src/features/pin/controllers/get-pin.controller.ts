import type { Request, Response } from 'express';
import { sendResponse } from '#utils/response/sendResponse.util.js';
import { pinService } from '../services/pin.service.js';

export const getPin = async (req: Request, res: Response) => {
  sendResponse(
    res,
    200,
    { pin: await pinService.getById(String(req.params.id)) },
    'Pin fetched successfully'
  );
};
