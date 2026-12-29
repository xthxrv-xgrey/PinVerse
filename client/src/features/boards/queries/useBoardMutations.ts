import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import type { FeedPage } from "@/features/pins/api/pins.api";
import { userKeys } from "@/features/users/queries/userKeys";
import {
  boardsApi,
  type Board,
  type CreateBoardPayload,
  type UpdateBoardPayload,
} from "../api/boards.api";
import { boardKeys } from "./boardKeys";

const adjustBoardCount = (board: Board, delta: number): Board => ({
  ...board,
  pinCount: Math.max(0, board.pinCount + delta),
});

export const useCreateBoardMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBoardPayload) => boardsApi.create(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(boardKeys.detail(created._id), created);
      queryClient.setQueryData<Board[]>(boardKeys.mine(), (old) =>
        old ? [created, ...old.filter((b) => b._id !== created._id)] : [created],
      );
      void queryClient.invalidateQueries({ queryKey: boardKeys.mine() });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "boards"],
      });
    },
  });
};

export const useUpdateBoardMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      boardId,
      payload,
    }: {
      boardId: string;
      payload: UpdateBoardPayload;
    }) => boardsApi.update(boardId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(boardKeys.detail(updated._id), updated);
      queryClient.setQueryData<Board[]>(boardKeys.mine(), (old) =>
        old?.map((board) =>
          board._id === updated._id ? { ...board, ...updated } : board,
        ),
      );
      void queryClient.invalidateQueries({ queryKey: boardKeys.mine() });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "boards"],
      });
    },
  });
};

export const useDeleteBoardMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boardId: string) => boardsApi.remove(boardId),
    onSuccess: (_data, boardId) => {
      queryClient.setQueryData<Board[]>(boardKeys.mine(), (old) =>
        old?.filter((board) => board._id !== boardId),
      );
      queryClient.setQueriesData<Board[]>(
        { queryKey: [...userKeys.all, "boards"] },
        (old) => old?.filter((board) => board._id !== boardId),
      );
      queryClient.removeQueries({ queryKey: boardKeys.detail(boardId) });
      queryClient.removeQueries({ queryKey: boardKeys.pins(boardId) });
      void queryClient.invalidateQueries({ queryKey: boardKeys.mine() });
    },
  });
};

interface TogglePinVars {
  boardId: string;
  pinId: string;
}

export const useSavePinToBoardMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ boardId, pinId }: TogglePinVars) =>
      boardsApi.savePin(boardId, pinId),
    onMutate: async ({ boardId, pinId }) => {
      const mineForPinKey = boardKeys.mineForPin(pinId);
      const mineKey = boardKeys.mine();
      const detailKey = boardKeys.detail(boardId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: mineForPinKey }),
        queryClient.cancelQueries({ queryKey: mineKey, exact: true }),
        queryClient.cancelQueries({ queryKey: detailKey }),
      ]);

      const previousMineForPin = queryClient.getQueryData<Board[]>(mineForPinKey);
      const previousMine = queryClient.getQueryData<Board[]>(mineKey);
      const previousDetail = queryClient.getQueryData<Board>(detailKey);

      const alreadySaved =
        previousMineForPin?.find((b) => b._id === boardId)?.hasPin ?? false;
      const delta = alreadySaved ? 0 : 1;

      queryClient.setQueryData<Board[]>(mineForPinKey, (old) =>
        old?.map((board) =>
          board._id === boardId
            ? { ...adjustBoardCount(board, delta), hasPin: true }
            : board,
        ),
      );

      if (delta > 0) {
        queryClient.setQueryData<Board[]>(mineKey, (old) =>
          old?.map((board) =>
            board._id === boardId ? adjustBoardCount(board, delta) : board,
          ),
        );
        queryClient.setQueryData<Board>(detailKey, (old) =>
          old ? adjustBoardCount(old, delta) : old,
        );
      }

      return { previousMineForPin, previousMine, previousDetail };
    },
    onError: (_err, { boardId, pinId }, context) => {
      if (!context) return;
      if (context.previousMineForPin !== undefined) {
        queryClient.setQueryData(
          boardKeys.mineForPin(pinId),
          context.previousMineForPin,
        );
      }
      if (context.previousMine !== undefined) {
        queryClient.setQueryData(boardKeys.mine(), context.previousMine);
      }
      if (context.previousDetail !== undefined) {
        queryClient.setQueryData(
          boardKeys.detail(boardId),
          context.previousDetail,
        );
      }
    },
    onSettled: (_data, _err, { boardId }) => {
      void queryClient.invalidateQueries({ queryKey: boardKeys.mine() });
      void queryClient.invalidateQueries({
        queryKey: boardKeys.detail(boardId),
      });
      void queryClient.invalidateQueries({ queryKey: boardKeys.pins(boardId) });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "boards"],
      });
    },
  });
};

export const useRemovePinFromBoardMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ boardId, pinId }: TogglePinVars) =>
      boardsApi.removePin(boardId, pinId),
    onMutate: async ({ boardId, pinId }) => {
      const mineForPinKey = boardKeys.mineForPin(pinId);
      const mineKey = boardKeys.mine();
      const detailKey = boardKeys.detail(boardId);
      const pinsKey = boardKeys.pins(boardId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: mineForPinKey }),
        queryClient.cancelQueries({ queryKey: mineKey, exact: true }),
        queryClient.cancelQueries({ queryKey: detailKey }),
        queryClient.cancelQueries({ queryKey: pinsKey }),
      ]);

      const previousMineForPin = queryClient.getQueryData<Board[]>(mineForPinKey);
      const previousMine = queryClient.getQueryData<Board[]>(mineKey);
      const previousDetail = queryClient.getQueryData<Board>(detailKey);
      const previousPins =
        queryClient.getQueryData<InfiniteData<FeedPage, string | null>>(pinsKey);

      const wasSaved =
        previousMineForPin?.find((b) => b._id === boardId)?.hasPin ??
        Boolean(
          previousPins?.pages.some((page) =>
            page.pins.some((pin) => pin._id === pinId),
          ),
        );
      const delta = wasSaved ? -1 : 0;

      queryClient.setQueryData<Board[]>(mineForPinKey, (old) =>
        old?.map((board) =>
          board._id === boardId
            ? { ...adjustBoardCount(board, delta), hasPin: false }
            : board,
        ),
      );

      if (delta < 0) {
        queryClient.setQueryData<Board[]>(mineKey, (old) =>
          old?.map((board) =>
            board._id === boardId ? adjustBoardCount(board, delta) : board,
          ),
        );
        queryClient.setQueryData<Board>(detailKey, (old) =>
          old ? adjustBoardCount(old, delta) : old,
        );
      }

      queryClient.setQueryData<InfiniteData<FeedPage, string | null>>(
        pinsKey,
        (old) =>
          old
            ? {
                ...old,
                pages: old.pages.map((page) => ({
                  ...page,
                  pins: page.pins.filter((pin) => pin._id !== pinId),
                })),
              }
            : old,
      );

      return { previousMineForPin, previousMine, previousDetail, previousPins };
    },
    onError: (_err, { boardId, pinId }, context) => {
      if (!context) return;
      if (context.previousMineForPin !== undefined) {
        queryClient.setQueryData(
          boardKeys.mineForPin(pinId),
          context.previousMineForPin,
        );
      }
      if (context.previousMine !== undefined) {
        queryClient.setQueryData(boardKeys.mine(), context.previousMine);
      }
      if (context.previousDetail !== undefined) {
        queryClient.setQueryData(
          boardKeys.detail(boardId),
          context.previousDetail,
        );
      }
      if (context.previousPins !== undefined) {
        queryClient.setQueryData(boardKeys.pins(boardId), context.previousPins);
      }
    },
    onSettled: (_data, _err, { boardId }) => {
      void queryClient.invalidateQueries({ queryKey: boardKeys.mine() });
      void queryClient.invalidateQueries({
        queryKey: boardKeys.detail(boardId),
      });
      void queryClient.invalidateQueries({ queryKey: boardKeys.pins(boardId) });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "boards"],
      });
    },
  });
};
