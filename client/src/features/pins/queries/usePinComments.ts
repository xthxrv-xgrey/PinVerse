import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  pinsApi,
  type CommentsPage,
  type PinComment,
} from "../api/pins.api";
import { pinKeys } from "./pinKeys";

export const usePinCommentsQuery = (pinId: string) =>
  useInfiniteQuery({
    queryKey: pinKeys.comments(pinId),
    queryFn: ({ pageParam, signal }) =>
      pinsApi.getComments(pinId, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: Boolean(pinId),
  });

export const useCreateCommentMutation = (pinId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => pinsApi.createComment(pinId, text),
    onSuccess: (newComment: PinComment) => {
      queryClient.setQueryData<InfiniteData<CommentsPage, string | null>>(
        pinKeys.comments(pinId),
        (old) => {
          if (!old || old.pages.length === 0) return old;
          const [firstPage, ...rest] = old.pages;
          return {
            ...old,
            pages: [
              { ...firstPage, comments: [newComment, ...firstPage.comments] },
              ...rest,
            ],
          };
        },
      );
    },
  });
};

export const useDeleteCommentMutation = (pinId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => pinsApi.deleteComment(pinId, commentId),
    onSuccess: (_data, deletedId) => {
      queryClient.setQueryData<InfiniteData<CommentsPage, string | null>>(
        pinKeys.comments(pinId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              comments: page.comments.filter((c) => c._id !== deletedId),
            })),
          };
        },
      );
    },
  });
};
