import { api } from "@/libs/axios";

export interface PublicUser {
  _id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
}

export interface UpdateProfilePayload {
  name?: string;
  bio?: string;
  username?: string;
}

const BASE = "/api/v1/users";

export const usersApi = {
  updateProfile: async (payload: UpdateProfilePayload): Promise<PublicUser> => {
    const res = await api.patch(`${BASE}/me`, payload);
    return res.data.data.user;
  },

  updateAvatar: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append("image", file);
    const res = await api.patch(`${BASE}/me/avatar`, form, { timeout: 30_000 });
    return res.data.data.avatar;
  },
};
