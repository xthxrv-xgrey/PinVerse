import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

export const useUserProfileQuery = (username?: string) => {
  const normalized = username?.trim().toLowerCase() ?? "";

  return useQuery({
    queryKey: userKeys.profile(normalized),
    queryFn: ({ signal }) => usersApi.getProfile(normalized, signal),
    enabled: normalized.length > 0,
  });
};
