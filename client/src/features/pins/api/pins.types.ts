import type { ApiResponse } from '@/types/api.types';

// Matches the pin model. There is no "processing" status.
export type PinEmbeddingStatus = 'pending' | 'ready' | 'failed';

export interface Pin {
  _id: string;
  userId: string;
  title: string;
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
  embeddingStatus: PinEmbeddingStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export type CreatePinResponse = ApiResponse<{
  pin: Pin;
}>;

export type GetPinResponse = ApiResponse<{
  pin: Pin;
}>;

export type GetFeedResponse = ApiResponse<{
  pins: Pin[];
  nextCursor: string | null;
}>;

export type SearchPinsResponse = ApiResponse<{
  pins: Pin[];
}>;

export interface CreatePinRequest {
  title?: string;
  image: File;
}

export interface GetFeedParams {
  cursor?: string;
}
