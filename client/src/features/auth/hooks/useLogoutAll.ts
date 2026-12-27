import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '../api/auth.api';
import { clearClientSession } from '../state/clear-client-session';

export function useLogoutAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logoutAll,

    onSuccess: () => {
      clearClientSession(queryClient);
    },
  });
}
