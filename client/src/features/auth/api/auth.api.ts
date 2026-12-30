import { api } from "@/libs/axios";

export interface AuthUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  followListsPrivate?: boolean;
}

const BASE = "/api/v1/auth";

export const authApi = {
  getMe: async (accessToken: string): Promise<AuthUser | undefined> => {
    const res = await api.get<{ data?: { user?: AuthUser } }>(`${BASE}/me`, {
      skipAuthRefresh: true,
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return res.data?.data?.user;
  },

  logout: async (): Promise<void> => {
    await api.post(`${BASE}/logout`);
  },

  logoutAll: async (): Promise<void> => {
    await api.post(`${BASE}/logout-all`);
  },
};
