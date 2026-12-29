import { useInfiniteQuery } from "@tanstack/react-query";
import type { FeedPage, Pin } from "@/features/pins/api/pins.api";
import { boardsApi } from "../api/boards.api";
import { boardKeys } from "./boardKeys";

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

export const useBoardPinsQuery = (boardId?: string, enabled = true) =>
  useInfiniteQuery({
    queryKey: boardKeys.pins(boardId ?? ""),
    queryFn: ({ pageParam, signal }) =>
      boardsApi.getBoardPins(boardId!, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.nextCursor) return undefined;
      const previousCursor = allPages.at(-2)?.nextCursor;
      if (lastPage.nextCursor === previousCursor) return undefined;
      return lastPage.nextCursor;
    },
    select: (data) => selectUniquePins(data.pages),
    enabled: enabled && Boolean(boardId),
  });
