import { useInfiniteQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

export const useFollowListQuery = (
  username: string,
  kind: "followers" | "following",
  enabled: boolean,
) => {
  const { user } = useAuth();
  const viewerScope = user?._id ?? "guest";

  return useInfiniteQuery({
    queryKey: userKeys.followList(username, kind, viewerScope),
    queryFn: ({ pageParam, signal }) =>
      kind === "followers"
        ? usersApi.getFollowers(username, pageParam, signal)
        : usersApi.getFollowing(username, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: Boolean(username && enabled),
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;
      if (status === 403 || status === 404) return false;
      return failureCount < 2;
    },
  });
};
