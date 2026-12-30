import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { pinsApi, type FeedPage, type Pin } from "../api/pins.api";
import { boardKeys } from "@/features/boards/queries/boardKeys";
import { userKeys } from "@/features/users/queries/userKeys";
import { pinKeys } from "./pinKeys";

const prependPinToFeed = (
  old: InfiniteData<FeedPage, string | null> | undefined,
  newPin: Pin,
): InfiniteData<FeedPage, string | null> | undefined => {
  if (!old || old.pages.length === 0) return old;

  const exists = old.pages.some((page) =>
    page.pins.some((pin) => pin._id === newPin._id),
  );
  if (exists) return old;

  const [firstPage, ...rest] = old.pages;
  return {
    ...old,
    pages: [{ ...firstPage, pins: [newPin, ...firstPage.pins] }, ...rest],
  };
};

const removePinFromFeed = (
  old: InfiniteData<FeedPage, string | null> | undefined,
  deletedId: string,
): InfiniteData<FeedPage, string | null> | undefined => {
  if (!old) return old;
  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      pins: page.pins.filter((pin) => pin._id !== deletedId),
    })),
  };
};

const removePinFromList = (
  old: Pin[] | undefined,
  deletedId: string,
): Pin[] | undefined => old?.filter((pin) => pin._id !== deletedId);

export const useCreatePinMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (form: FormData) => pinsApi.create(form),
    onSuccess: (newPin) => {
      queryClient.setQueryData(pinKeys.detail(newPin._id), newPin);
      queryClient.setQueriesData<InfiniteData<FeedPage, string | null>>(
        { queryKey: pinKeys.feeds() },
        (old) => prependPinToFeed(old, newPin),
      );
      void queryClient.invalidateQueries({ queryKey: pinKeys.searches() });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "pins"],
      });
    },
  });
};

export const useDeletePinMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pinsApi.remove(id),
    onSuccess: (_data, deletedId) => {
      queryClient.setQueriesData<InfiniteData<FeedPage, string | null>>(
        { queryKey: pinKeys.feeds() },
        (old) => removePinFromFeed(old, deletedId),
      );
      queryClient.setQueriesData<Pin[]>(
        { queryKey: pinKeys.searches() },
        (old) => removePinFromList(old, deletedId),
      );
      queryClient.setQueriesData<Pin[]>(
        { queryKey: pinKeys.similars() },
        (old) => removePinFromList(old, deletedId),
      );
      queryClient.setQueriesData<InfiniteData<FeedPage, string | null>>(
        { queryKey: [...userKeys.all, "pins"] },
        (old) => removePinFromFeed(old, deletedId),
      );
      queryClient.removeQueries({ queryKey: pinKeys.detail(deletedId) });
      queryClient.removeQueries({ queryKey: pinKeys.similar(deletedId) });
      queryClient.removeQueries({ queryKey: pinKeys.comments(deletedId) });
      void queryClient.invalidateQueries({ queryKey: boardKeys.all });
      void queryClient.invalidateQueries({
        queryKey: [...userKeys.all, "boards"],
      });
    },
  });
};

export const useToggleLikeMutation = (pinId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nextLiked: boolean) =>
      nextLiked ? pinsApi.like(pinId) : pinsApi.unlike(pinId),
    onMutate: async (nextLiked) => {
      const key = pinKeys.detail(pinId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Pin>(key);

      if (previous) {
        const currentCount = previous.likeCount ?? 0;
        const delta = nextLiked === Boolean(previous.likedByMe) ? 0 : nextLiked ? 1 : -1;
        queryClient.setQueryData<Pin>(key, {
          ...previous,
          likedByMe: nextLiked,
          likeCount: Math.max(0, currentCount + delta),
        });
      }

      return { previous };
    },
    onError: (_err, _nextLiked, context) => {
      if (context?.previous) {
        queryClient.setQueryData(pinKeys.detail(pinId), context.previous);
      }
    },
    onSuccess: (data) => {
      queryClient.setQueryData<Pin>(pinKeys.detail(pinId), (old) =>
        old
          ? {
              ...old,
              likeCount: data.likeCount,
              likedByMe: data.likedByMe,
            }
          : old,
      );
    },
  });
};
