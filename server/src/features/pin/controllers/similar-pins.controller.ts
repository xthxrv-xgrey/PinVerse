import type { Request, Response } from 'express';
import ApiResponse from '#core/response/ApiResponse.js';
import { pinService } from '../services/pin.service.js';

export const similarPins = async (req: Request, res: Response) => {
  const pins = await pinService.similar(String(req.params.id));
  res.status(200).json(new ApiResponse(200, { pins }));
};
