import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';

import type { RefreshResponse } from './auth.types';
import { useAuthStore } from '../state/auth.store';

// One refresh at a time. The server rotates the refresh token, so a second
// call in parallel (including React StrictMode) would log the user out.
let refreshPromise: Promise<string> | null = null;
let bootstrapPromise: Promise<void> | null = null;

export function refreshSession(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = api
    .post<ApiResponse<RefreshResponse>>('/api/v1/auth/refresh', undefined, {
      skipAuthRefresh: true,
    })
    .then(({ data }) => {
      const accessToken = data.data.accessToken;
      useAuthStore.getState().setAccessToken(accessToken);
      return accessToken;
    })
    .catch((error: unknown) => {
      useAuthStore.getState().clearAccessToken();
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// App load calls this once. Google sign-in lands on the site root, so this
// is also how a new login picks up the refresh cookie.
export function bootstrapAuth(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = refreshSession()
      .then(() => undefined)
      .catch(() => undefined)
      .finally(() => {
        useAuthStore.getState().setAuthReady(true);
      });
  }

  return bootstrapPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as InternalAxiosRequestConfig | undefined;
    const url = config?.url ?? '';
    const isRefresh = config?.skipAuthRefresh || url.includes('/api/v1/auth/refresh');

    if (!config || error.response?.status !== 401 || isRefresh || config._retry) {
      return Promise.reject(error);
    }

    config._retry = true;

    try {
      const accessToken = await refreshSession();
      config.headers.Authorization = `Bearer ${accessToken}`;
      return api.request(config);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);
