import { useQuery } from "@tanstack/react-query";
import { boardsApi } from "../api/boards.api";
import { boardKeys } from "./boardKeys";

export const useBoardQuery = (boardId?: string) =>
  useQuery({
    queryKey: boardKeys.detail(boardId ?? ""),
    queryFn: ({ signal }) => boardsApi.getById(boardId!, signal),
    enabled: Boolean(boardId),
  });
