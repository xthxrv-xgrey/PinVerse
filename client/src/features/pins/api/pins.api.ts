import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';

import type {
  Pin,
  CreatePinResponse,
  GetPinResponse,
  GetFeedResponse,
  SearchPinsResponse,
  CreatePinRequest,
  GetFeedParams,
} from './pins.types';

export const pinsApi = {
  create: async (payload: CreatePinRequest): Promise<Pin> => {
    const formData = new FormData();

    formData.append('image', payload.image);

    if (payload.title) {
      formData.append('title', payload.title);
    }

    const { data } = await api.post<ApiResponse<CreatePinResponse['data']>>(
      '/api/v1/pins',
      formData,
      { timeout: 60_000 }
    );

    return data.data.pin;
  },

  getFeed: async (params?: GetFeedParams): Promise<GetFeedResponse['data']> => {
    const { data } = await api.get<ApiResponse<GetFeedResponse['data']>>('/api/v1/pins', {
      params,
    });

    return data.data;
  },

  getById: async (id: string): Promise<Pin> => {
    const { data } = await api.get<ApiResponse<GetPinResponse['data']>>(`/api/v1/pins/${id}`);

    return data.data.pin;
  },

  // The server reads `q` (1-200 characters) and returns up to 20 pins.
  search: async (q: string): Promise<SearchPinsResponse['data']> => {
    const { data } = await api.get<ApiResponse<SearchPinsResponse['data']>>(
      '/api/v1/pins/search',
      { params: { q } }
    );

    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/pins/${id}`);
  },
};
