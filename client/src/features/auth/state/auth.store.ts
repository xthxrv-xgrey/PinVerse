import { create } from 'zustand';

interface AuthState {
  accessToken: string | null;
  // False until the first refresh on this page load has settled.
  isAuthReady: boolean;

  setAccessToken: (token: string | null) => void;
  clearAccessToken: () => void;
  setAuthReady: (ready: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  isAuthReady: false,

  setAccessToken: (token) => set({ accessToken: token }),

  clearAccessToken: () => set({ accessToken: null }),

  setAuthReady: (ready) => set({ isAuthReady: ready }),
}));
