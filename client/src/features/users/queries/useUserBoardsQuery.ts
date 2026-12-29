import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

export const useUserBoardsQuery = (username?: string, enabled = true) => {
  const normalized = username?.trim().toLowerCase() ?? "";

  return useQuery({
    queryKey: userKeys.boards(normalized),
    queryFn: ({ signal }) => usersApi.getUserBoards(normalized, signal),
    enabled: enabled && normalized.length > 0,
  });
};
