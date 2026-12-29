import { api } from "@/libs/axios";

export interface Board {
  _id: string;
  userId: string;
  name: string;
  description: string;
  isPrivate: boolean;
  pinCount: number;
  createdAt: string;
  updatedAt: string;
  hasPin?: boolean;
}

const BASE = "/api/v1/boards";

export const boardsApi = {
  getMyBoards: async (
    pinId?: string,
    signal?: AbortSignal,
  ): Promise<Board[]> => {
    const res = await api.get(`${BASE}/me`, {
      params: pinId ? { pinId } : {},
      signal,
    });
    return res.data.data.boards;
  },
};
