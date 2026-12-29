import { api } from "@/libs/axios";
import type { FeedPage } from "@/features/pins/api/pins.api";
import type { Board } from "@/features/boards/api/boards.api";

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
  getProfile: async (
    username: string,
    signal?: AbortSignal,
  ): Promise<PublicUser> => {
    const res = await api.get(`${BASE}/${encodeURIComponent(username)}`, {
      signal,
    });
    return res.data.data.user;
  },

  getUserPins: async (
    username: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FeedPage> => {
    const res = await api.get(`${BASE}/${encodeURIComponent(username)}/pins`, {
      params: cursor ? { cursor } : {},
      signal,
    });
    return res.data.data;
  },

  getUserBoards: async (
    username: string,
    signal?: AbortSignal,
  ): Promise<Board[]> => {
    const res = await api.get(
      `${BASE}/${encodeURIComponent(username)}/boards`,
      { signal },
    );
    return res.data.data.boards;
  },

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
