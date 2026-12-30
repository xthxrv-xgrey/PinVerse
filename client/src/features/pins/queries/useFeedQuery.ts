import { useInfiniteQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { pinsApi, type FeedPage, type Pin } from "../api/pins.api";
import { pinKeys } from "./pinKeys";

// Deduplicate across pages while keeping page order so pins never shift columns.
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

export const useFeedQuery = () => {
  const { user } = useAuth();
  const scope = user?._id ?? "guest";

  return useInfiniteQuery({
    queryKey: pinKeys.feed(scope),
    queryFn: ({ pageParam, signal }) => pinsApi.getFeed(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage, allPages) => {
      const next = lastPage.nextCursor;
      if (!next) return undefined;
      // Never repeat any previously seen cursor (prevents loops on cache expiry fallback).
      const seenCursors = allPages.slice(0, -1).map((page) => page.nextCursor);
      if (seenCursors.includes(next)) return undefined;
      return next;
    },
    select: (data) => selectUniquePins(data.pages),
  });
};
