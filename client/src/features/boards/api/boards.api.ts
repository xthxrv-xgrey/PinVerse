import { api } from "@/libs/axios";
import type { FeedPage } from "@/features/pins/api/pins.api";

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

export interface CreateBoardPayload {
  name: string;
  description?: string;
  isPrivate?: boolean;
}

export interface UpdateBoardPayload {
  name?: string;
  description?: string;
  isPrivate?: boolean;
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

  getById: async (boardId: string, signal?: AbortSignal): Promise<Board> => {
    const res = await api.get(`${BASE}/${encodeURIComponent(boardId)}`, {
      signal,
    });
    return res.data.data.board;
  },

  getBoardPins: async (
    boardId: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FeedPage> => {
    const res = await api.get(`${BASE}/${encodeURIComponent(boardId)}/pins`, {
      params: cursor ? { cursor } : {},
      signal,
    });
    return res.data.data;
  },

  create: async (payload: CreateBoardPayload): Promise<Board> => {
    const res = await api.post(BASE, payload);
    return res.data.data.board;
  },

  update: async (
    boardId: string,
    payload: UpdateBoardPayload,
  ): Promise<Board> => {
    const res = await api.patch(
      `${BASE}/${encodeURIComponent(boardId)}`,
      payload,
    );
    return res.data.data.board;
  },

  remove: async (boardId: string): Promise<void> => {
    await api.delete(`${BASE}/${encodeURIComponent(boardId)}`);
  },

  savePin: async (boardId: string, pinId: string): Promise<void> => {
    await api.put(
      `${BASE}/${encodeURIComponent(boardId)}/pins/${encodeURIComponent(pinId)}`,
    );
  },

  removePin: async (boardId: string, pinId: string): Promise<void> => {
    await api.delete(
      `${BASE}/${encodeURIComponent(boardId)}/pins/${encodeURIComponent(pinId)}`,
    );
  },
};
