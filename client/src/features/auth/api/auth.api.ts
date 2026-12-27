import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';

import type { AuthUser, RefreshResponse, CurrentUserResponse } from './auth.types';
import { refreshSession } from './refresh-session';

export const authApi = {
  refresh: async (): Promise<RefreshResponse> => {
    const accessToken = await refreshSession();

    return { accessToken };
  },

  getCurrentUser: async (): Promise<AuthUser> => {
    const { data } = await api.get<ApiResponse<CurrentUserResponse>>('/api/v1/auth/me');

    return data.data.user;
  },

  logout: async (): Promise<void> => {
    await api.post('/api/v1/auth/logout');
  },

  logoutAll: async (): Promise<void> => {
    await api.post('/api/v1/auth/logout-all');
  },
};
