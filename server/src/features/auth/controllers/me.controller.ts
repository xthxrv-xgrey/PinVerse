import { sendResponse } from '#utils/response/sendResponse.util.js';
import type { Request, Response } from 'express';

export const meController = (req: Request, res: Response) => {
  const user = req.user;
  sendResponse(res, 200, { user }, 'User fetched successfully!');
};
