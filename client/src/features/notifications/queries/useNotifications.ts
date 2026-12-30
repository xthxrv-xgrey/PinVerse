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
