import { api } from "@/libs/axios";

export interface PinAuthor {
  _id: string;
  name: string;
  username: string;
  avatar: string;
}

export interface Pin {
  _id: string;
  userId: string;
  title: string;
  imageUrl: string;
  width: number;
  height: number;
  embeddingStatus: "pending" | "ready" | "failed";
  createdAt: string;
  author?: PinAuthor | null;
  likeCount?: number;
  likedByMe?: boolean;
}

export interface LikeResult {
  likeCount: number;
  likedByMe: boolean;
}

export interface PinComment {
  _id: string;
  pinId: string;
  userId: string;
  text: string;
  createdAt: string;
  author?: PinAuthor | null;
}

export interface CommentsPage {
  comments: PinComment[];
  nextCursor: string | null;
}

export interface FeedPage {
  pins: Pin[];
  nextCursor: string | null;
}

const BASE = "/api/v1/pins";

export const pinsApi = {
  getFeed: async (
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FeedPage> => {
    const res = await api.get(BASE, {
      params: cursor ? { cursor } : {},
      signal,
    });
    return res.data.data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<Pin> => {
    const res = await api.get(`${BASE}/${id}`, { signal });
    return res.data.data.pin;
  },

  getSimilar: async (id: string, signal?: AbortSignal): Promise<Pin[]> => {
    const res = await api.get(`${BASE}/${id}/similar`, { signal });
    return res.data.data.pins;
  },

  search: async (q: string, signal?: AbortSignal): Promise<Pin[]> => {
    const res = await api.get(`${BASE}/search`, { params: { q }, signal });
    return res.data.data.pins;
  },

  searchByImage: async (file: File, signal?: AbortSignal): Promise<Pin[]> => {
    const form = new FormData();
    form.append("image", file);
    const res = await api.post(`${BASE}/search/image`, form, {
      timeout: 30_000,
      signal,
    });
    return res.data.data.pins;
  },

  generateTitle: async (file: File, signal?: AbortSignal): Promise<string> => {
    const form = new FormData();
    form.append("image", file);
    const res = await api.post(`${BASE}/generate-title`, form, {
      timeout: 30_000,
      signal,
    });
    return String(res.data?.data?.title ?? "").trim().slice(0, 100);
  },

  create: async (form: FormData): Promise<Pin> => {
    const res = await api.post(BASE, form, { timeout: 60_000 });
    return res.data.data.pin;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },

  like: async (id: string): Promise<LikeResult> => {
    const res = await api.put(`${BASE}/${id}/like`);
    return res.data.data;
  },

  unlike: async (id: string): Promise<LikeResult> => {
    const res = await api.delete(`${BASE}/${id}/like`);
    return res.data.data;
  },

  recordView: async (id: string): Promise<void> => {
    await api.post(`${BASE}/${id}/view`);
  },

  getComments: async (
    pinId: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<CommentsPage> => {
    const res = await api.get(`${BASE}/${pinId}/comments`, {
      params: cursor ? { cursor } : {},
      signal,
    });
    return res.data.data;
  },

  createComment: async (pinId: string, text: string): Promise<PinComment> => {
    const res = await api.post(`${BASE}/${pinId}/comments`, { text });
    return res.data.data.comment;
  },

  deleteComment: async (pinId: string, commentId: string): Promise<void> => {
    await api.delete(`${BASE}/${pinId}/comments/${commentId}`);
  },
};
