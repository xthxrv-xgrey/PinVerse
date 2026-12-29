import { useInfiniteQuery } from "@tanstack/react-query";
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

export const useFeedQuery = () =>
  useInfiniteQuery({
    queryKey: pinKeys.feeds(),
    queryFn: ({ pageParam, signal }) => pinsApi.getFeed(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.nextCursor) return undefined;
      const previousCursor = allPages.at(-2)?.nextCursor;
      if (lastPage.nextCursor === previousCursor) return undefined;
      return lastPage.nextCursor;
    },
    select: (data) => selectUniquePins(data.pages),
  });
