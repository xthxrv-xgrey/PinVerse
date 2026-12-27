import { useQuery } from '@tanstack/react-query';

import { authApi } from '../api/auth.api';
import { useAuthStore } from '../state/auth.store';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export function useCurrentUser() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: authKeys.me(),

    queryFn: authApi.getCurrentUser,

    enabled: !!accessToken,

    staleTime: 5 * 60 * 1000,

    retry: false,
  });
}
