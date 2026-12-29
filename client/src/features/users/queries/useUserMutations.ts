import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { setUser } from "@/features/auth/state/authSlice";
import { usersApi, type UpdateProfilePayload } from "../api/users.api";
import { userKeys } from "./userKeys";

export const useUpdateProfileMutation = () => {
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      usersApi.updateProfile(payload),
    onSuccess: (updated) => {
      if (currentUser) {
        // Merge so email (omitted by PATCH /users/me) is preserved in Redux.
        dispatch(setUser({ ...currentUser, ...updated }));
      }
      void queryClient.invalidateQueries({ queryKey: userKeys.profiles() });
    },
  });
};

export const useUpdateAvatarMutation = () => {
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => usersApi.updateAvatar(file),
    onSuccess: (avatar) => {
      if (currentUser) {
        dispatch(setUser({ ...currentUser, avatar }));
      }
      void queryClient.invalidateQueries({ queryKey: userKeys.profiles() });
    },
  });
};
