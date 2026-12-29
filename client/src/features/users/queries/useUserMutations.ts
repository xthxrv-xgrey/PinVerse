import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { setUser } from "@/features/auth/state/authSlice";
import { usersApi, type UpdateProfilePayload } from "../api/users.api";
import { pinKeys } from "@/features/pins/queries/pinKeys";
import { userKeys } from "./userKeys";

export const useUpdateProfileMutation = () => {
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      usersApi.updateProfile(payload),
    onSuccess: (updated) => {
      const previousUsername = currentUser?.username;
      const usernameChanged =
        previousUsername !== undefined &&
        previousUsername.toLowerCase() !== updated.username.toLowerCase();

      if (currentUser) {
        // Merge so email (omitted by PATCH /users/me) is preserved in Redux.
        dispatch(setUser({ ...currentUser, ...updated }));
      }

      if (usernameChanged && previousUsername) {
        queryClient.removeQueries({
          queryKey: userKeys.profile(previousUsername),
        });
        queryClient.removeQueries({
          queryKey: userKeys.pins(previousUsername),
        });
        queryClient.removeQueries({
          queryKey: userKeys.boards(previousUsername),
        });
        void queryClient.invalidateQueries({
          queryKey: userKeys.pins(updated.username),
        });
        void queryClient.invalidateQueries({
          queryKey: userKeys.boards(updated.username),
        });
      }

      queryClient.setQueryData(userKeys.profile(updated.username), updated);
      void queryClient.invalidateQueries({ queryKey: pinKeys.details() });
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
        queryClient.setQueryData(userKeys.profile(currentUser.username), {
          _id: currentUser._id,
          name: currentUser.name,
          username: currentUser.username,
          bio: currentUser.bio,
          avatar,
        });
      }
      void queryClient.invalidateQueries({ queryKey: userKeys.profiles() });
      void queryClient.invalidateQueries({ queryKey: pinKeys.details() });
    },
  });
};
