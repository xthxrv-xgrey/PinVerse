import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import {
  bootstrapAuth,
  logoutAll,
  logoutUser,
} from "@/features/auth/state/authAction";

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, accessToken, isLoading } = useSelector(
    (state: RootState) => state.auth,
  );

  const isAuthenticated = Boolean(user && accessToken);

  const refreshAuth = useCallback(() => dispatch(bootstrapAuth()), [dispatch]);
  const logout = useCallback(() => dispatch(logoutUser()), [dispatch]);
  const logoutAllDevices = useCallback(() => dispatch(logoutAll()), [dispatch]);

  return {
    user,
    accessToken,
    isLoading,
    isAuthenticated,
    refreshAuth,
    logout,
    logoutAllDevices,
  };
};
