import { api } from "@/libs/axios";

export interface NotificationActor {
  _id: string;
  name: string;
  username: string;
  avatar: string;
}

export interface NotificationPin {
  _id: string;
  title: string;
  imageUrl: string;
}

export interface AppNotification {
  _id: string;
  recipientId: string;
  actorId: string;
  pinId: string | null;
  type: "like" | "comment" | "follow";
  commentId: string | null;
  readAt: string | null;
  createdAt: string;
  actor: NotificationActor | null;
  pin: NotificationPin | null;
}

export interface NotificationsPage {
  notifications: AppNotification[];
  nextCursor: string | null;
}

const BASE = "/api/v1/notifications";

export const notificationsApi = {
  list: async (
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<NotificationsPage> => {
    const res = await api.get(BASE, {
      params: cursor ? { cursor } : {},
      signal,
    });
    return res.data.data;
  },

  unreadCount: async (signal?: AbortSignal): Promise<number> => {
    const res = await api.get(`${BASE}/unread-count`, { signal });
    return Number(res.data?.data?.count ?? 0);
  },

  markAllRead: async (): Promise<void> => {
    await api.post(`${BASE}/read-all`);
  },

  markRead: async (
    id: string,
  ): Promise<{ _id: string; readAt: string }> => {
    const res = await api.post(`${BASE}/${id}/read`);
    return res.data.data.notification;
  },
};
