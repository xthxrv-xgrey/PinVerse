import { useQuery } from "@tanstack/react-query";
import { boardsApi } from "../api/boards.api";
import { boardKeys } from "./boardKeys";

export const useMyBoardsQuery = (enabled = true) =>
  useQuery({
    queryKey: boardKeys.mine(),
    queryFn: ({ signal }) => boardsApi.getMyBoards(undefined, signal),
    enabled,
  });
