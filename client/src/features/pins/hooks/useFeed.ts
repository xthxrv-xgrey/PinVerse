import { useInfiniteQuery } from '@tanstack/react-query';

import { pinsApi } from '../api/pins.api';
import { pinsKeys } from '../api/pins.keys';

export function useFeed() {
  return useInfiniteQuery({
    queryKey: pinsKeys.feed(),
    queryFn: ({ pageParam }) => pinsApi.getFeed(pageParam ? { cursor: pageParam } : undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
