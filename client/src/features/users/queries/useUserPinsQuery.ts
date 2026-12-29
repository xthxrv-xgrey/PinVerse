import { useInfiniteQuery } from "@tanstack/react-query";
import type { FeedPage, Pin } from "@/features/pins/api/pins.api";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

const selectUniquePins = (pages: FeedPage[]): Pin[] => {
  const seen = new Set<string>();
  const unique: Pin[] = [];

  for (const page of pages) {
    for (const pin of page.pins) {
      if (!seen.has(pin._id)) {
        seen.add(pin._id);
        unique.push(pin);
      }
    }
  }

  return unique;
};

export const useUserPinsQuery = (username?: string, enabled = true) => {
  const normalized = username?.trim().toLowerCase() ?? "";

  return useInfiniteQuery({
    queryKey: userKeys.pins(normalized),
    queryFn: ({ pageParam, signal }) =>
      usersApi.getUserPins(normalized, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.nextCursor) return undefined;
      const previousCursor = allPages.at(-2)?.nextCursor;
      if (lastPage.nextCursor === previousCursor) return undefined;
      return lastPage.nextCursor;
    },
    select: (data) => selectUniquePins(data.pages),
    enabled: enabled && normalized.length > 0,
  });
};
