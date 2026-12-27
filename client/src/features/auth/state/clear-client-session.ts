import type { QueryClient } from '@tanstack/react-query';

import { authKeys } from '../hooks/useCurrentUser';
import { useAuthStore } from './auth.store';

export function clearClientSession(queryClient: QueryClient) {
  useAuthStore.getState().clearAccessToken();

  queryClient.removeQueries({ queryKey: authKeys.me() });

  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== 'auth',
  });
}
