import { useEffect } from 'react';

import { bootstrapAuth } from '../api/refresh-session';
import { useAuthStore } from '../state/auth.store';

export function useAuthBootstrap() {
  const isAuthReady = useAuthStore((state) => state.isAuthReady);

  useEffect(() => {
    void bootstrapAuth();
  }, []);

  return { isPending: !isAuthReady };
}
