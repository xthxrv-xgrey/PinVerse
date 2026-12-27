import { useQuery } from '@tanstack/react-query';

import { pinsApi } from '../api/pins.api';
import { pinsKeys } from '../api/pins.keys';

export function usePin(id: string) {
  return useQuery({
    queryKey: pinsKeys.detail(id),
    queryFn: () => pinsApi.getById(id),
    enabled: id.length > 0,
  });
}
