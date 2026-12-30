import { api } from "@/libs/axios";
import type { FeedPage } from "@/features/pins/api/pins.api";
import type { Board } from "@/features/boards/api/boards.api";

export interface PublicUser {
  _id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  followListsPrivate?: boolean;
  followerCount?: number;
  followingCount?: number;
  followedByMe?: boolean;
}

export interface FollowListUser {
  name: string;
  username: string;
  avatar: string;
  followedByMe: boolean;
}

export interface FollowListPage {
  users: FollowListUser[];
  nextCursor: string | null;
}

export interface FollowResult {
  followerCount: number;
  followingCount: number;
  followedByMe: boolean;
}

export interface UserSearchResult {
  name: string;
  username: string;
  avatar: string;
}

export interface UpdateProfilePayload {
  name?: string;
  bio?: string;
  username?: string;
  followListsPrivate?: boolean;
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

  follow: async (username: string): Promise<FollowResult> => {
    const res = await api.put(`${BASE}/${encodeURIComponent(username)}/follow`);
    return res.data.data;
  },

  unfollow: async (username: string): Promise<FollowResult> => {
    const res = await api.delete(
      `${BASE}/${encodeURIComponent(username)}/follow`,
    );
    return res.data.data;
  },

  search: async (
    q: string,
    signal?: AbortSignal,
  ): Promise<UserSearchResult[]> => {
    const res = await api.get(`${BASE}/search`, { params: { q }, signal });
    return res.data.data.users;
  },

  getFollowers: async (
    username: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FollowListPage> => {
    const res = await api.get(
      `${BASE}/${encodeURIComponent(username)}/followers`,
      { params: cursor ? { cursor } : {}, signal },
    );
    return res.data.data;
  },

  getFollowing: async (
    username: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FollowListPage> => {
    const res = await api.get(
      `${BASE}/${encodeURIComponent(username)}/following`,
      { params: cursor ? { cursor } : {}, signal },
    );
    return res.data.data;
  },
};
