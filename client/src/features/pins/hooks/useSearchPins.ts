import { useQuery } from '@tanstack/react-query';

import { pinsApi } from '../api/pins.api';
import { pinsKeys } from '../api/pins.keys';

export function useSearchPins(q: string) {
  const query = q.trim();

  return useQuery({
    queryKey: pinsKeys.search(query),
    queryFn: () => pinsApi.search(query),
    enabled: query.length >= 1 && query.length <= 200,
  });
}
