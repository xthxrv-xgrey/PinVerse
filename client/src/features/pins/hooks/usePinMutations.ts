import { useMutation, useQueryClient } from '@tanstack/react-query';

import { pinsApi } from '../api/pins.api';
import { pinsKeys } from '../api/pins.keys';
import type { CreatePinRequest } from '../api/pins.types';

function invalidatePinLists(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: pinsKeys.feed() }),
    queryClient.invalidateQueries({ queryKey: pinsKeys.searches() }),
  ]);
}

export function useCreatePin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePinRequest) => pinsApi.create(payload),

    onSuccess: (pin) => {
      queryClient.setQueryData(pinsKeys.detail(pin._id), pin);
      return invalidatePinLists(queryClient);
    },
  });
}

export function useDeletePin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pinsApi.delete(id),

    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: pinsKeys.detail(id) });
      return invalidatePinLists(queryClient);
    },
  });
}
