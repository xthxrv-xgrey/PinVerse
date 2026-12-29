import { useQuery } from "@tanstack/react-query";
import { boardsApi } from "../api/boards.api";
import { boardKeys } from "./boardKeys";

export const useMyBoardsForPinQuery = (pinId?: string, enabled = true) =>
  useQuery({
    queryKey: boardKeys.mineForPin(pinId ?? ""),
    queryFn: ({ signal }) => boardsApi.getMyBoards(pinId, signal),
    enabled: enabled && Boolean(pinId),
  });
