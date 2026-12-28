import { api } from "@/libs/axios";

export interface Pin {
  _id: string;
  userId: string;
  title: string;
  imageUrl: string;
  width: number;
  height: number;
  embeddingStatus: "pending" | "ready" | "failed";
  createdAt: string;
}

export interface FeedPage {
  pins: Pin[];
  nextCursor: string | null;
}

const BASE = "/api/v1/pins";

export const pinsApi = {
  getFeed: async (cursor: string | null): Promise<FeedPage> => {
    const res = await api.get(BASE, { params: cursor ? { cursor } : {} });
    return res.data.data;
  },

  getById: async (id: string): Promise<Pin> => {
    const res = await api.get(`${BASE}/${id}`);
    return res.data.data.pin;
  },

  getSimilar: async (id: string): Promise<Pin[]> => {
    const res = await api.get(`${BASE}/${id}/similar`);
    return res.data.data.pins;
  },

  search: async (q: string): Promise<Pin[]> => {
    const res = await api.get(`${BASE}/search`, { params: { q } });
    return res.data.data.pins;
  },

  create: async (form: FormData): Promise<Pin> => {
    const res = await api.post(BASE, form, { timeout: 60_000 });
    return res.data.data.pin;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};
