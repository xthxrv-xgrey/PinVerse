import { Navigate, Outlet } from 'react-router';

import { useAuthStore } from '@/features/auth/state/auth.store';

const ProtectedRoutes = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthReady = useAuthStore((state) => state.isAuthReady);

  // The refresh cookie is checked on load. Redirecting before that finishes
  // would send a logged-in user away from /create.
  if (!isAuthReady) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <span
          aria-hidden="true"
          className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent"
        />
        <p className="text-sm text-muted-foreground">Checking your session…</p>
      </div>
    );
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;
