import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/features/auth/hooks/useAuth";
import LoadingPage from "@/shared/pages/LoadingPage";

interface RedirectState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

const getSafeRedirectPath = (state: unknown): string => {
  const from = (state as RedirectState | null)?.from;

  if (
    from?.pathname &&
    from.pathname.startsWith("/") &&
    !from.pathname.startsWith("//")
  ) {
    return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
  }

  return "/";
};

const AuthRoutes = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingPage />;

  if (isAuthenticated) {
    return <Navigate to={getSafeRedirectPath(location.state)} replace />;
  }

  return <Outlet />;
};

export default AuthRoutes;
