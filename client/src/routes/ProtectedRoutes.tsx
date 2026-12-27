import { Navigate, Outlet } from 'react-router';

import { useAuthStore } from '@/features/auth/state/auth.store';

const ProtectedRoutes = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthReady = useAuthStore((state) => state.isAuthReady);

  // The refresh cookie is checked on load. Redirecting before that finishes
  // would send a logged-in user away from /create.
  if (!isAuthReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Checking your session...</p>
      </div>
    );
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;
