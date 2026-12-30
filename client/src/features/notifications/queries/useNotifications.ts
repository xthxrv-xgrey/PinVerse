import { useEffect, useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  notificationsApi,
  type NotificationsPage,
} from "../api/notifications.api";
import { notificationKeys } from "./notificationKeys";

const POLL_INTERVAL_MS = 60_000;

const useIsTabVisible = () => {
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );

  useEffect(() => {
    const handleChange = () => {
      setVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleChange);
    return () => document.removeEventListener("visibilitychange", handleChange);
  }, []);

  return visible;
};

export const useUnreadNotificationsQuery = () => {
  const { user, isAuthenticated } = useAuth();
  const isTabVisible = useIsTabVisible();
  const userId = user?._id ?? "";

  return useQuery({
    queryKey: notificationKeys.unreadCount(userId),
    queryFn: ({ signal }) => notificationsApi.unreadCount(signal),
    enabled: Boolean(isAuthenticated && userId),
    refetchInterval:
      isAuthenticated && userId && isTabVisible ? POLL_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
};

export const useNotificationsQuery = () => {
  const { user, isAuthenticated } = useAuth();
  const userId = user?._id ?? "";

  return useInfiniteQuery({
    queryKey: notificationKeys.list(userId),
    queryFn: ({ pageParam, signal }) =>
      notificationsApi.list(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: Boolean(isAuthenticated && userId),
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?._id ?? "";

  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      if (!userId) return;
      queryClient.setQueryData(notificationKeys.unreadCount(userId), 0);
      queryClient.setQueryData<InfiniteData<NotificationsPage, string | null>>(
        notificationKeys.list(userId),
        (old) => {
          if (!old) return old;
          const now = new Date().toISOString();
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map((n) =>
                n.readAt ? n : { ...n, readAt: now },
              ),
            })),
          };
        },
      );
    },
  });
};

export const useMarkNotificationReadMutation = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?._id ?? "";

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onMutate: async (id) => {
      if (!userId) return { previousList: undefined, previousCount: undefined };

      const listKey = notificationKeys.list(userId);
      const countKey = notificationKeys.unreadCount(userId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: countKey }),
      ]);

      const previousList =
        queryClient.getQueryData<InfiniteData<NotificationsPage, string | null>>(
          listKey,
        );
      const previousCount = queryClient.getQueryData<number>(countKey);

      let wasUnread = false;
      if (previousList) {
        const now = new Date().toISOString();
        queryClient.setQueryData<InfiniteData<NotificationsPage, string | null>>(
          listKey,
          {
            ...previousList,
            pages: previousList.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map((n) => {
                if (n._id === id && !n.readAt) {
                  wasUnread = true;
                  return { ...n, readAt: now };
                }
                return n;
              }),
            })),
          },
        );
      }

      if (wasUnread && typeof previousCount === "number") {
        queryClient.setQueryData<number>(
          countKey,
          Math.max(0, previousCount - 1),
        );
      }

      return { previousList, previousCount };
    },
    onError: (_err, _id, context) => {
      if (!userId || !context) return;
      if (context.previousList !== undefined) {
        queryClient.setQueryData(
          notificationKeys.list(userId),
          context.previousList,
        );
      }
      if (context.previousCount !== undefined) {
        queryClient.setQueryData(
          notificationKeys.unreadCount(userId),
          context.previousCount,
        );
      }
    },
    onSuccess: (notification) => {
      if (!userId) return;
      queryClient.setQueryData<InfiniteData<NotificationsPage, string | null>>(
        notificationKeys.list(userId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map((n) =>
                n._id === notification._id
                  ? { ...n, readAt: notification.readAt }
                  : n,
              ),
            })),
          };
        },
      );
    },
  });
};
