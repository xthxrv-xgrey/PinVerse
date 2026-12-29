import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import axios from "axios";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Compass,
  LayoutGrid,
  Loader2,
  Lock,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import { useBoardQuery } from "@/features/boards/queries/useBoardQuery";
import { useBoardPinsQuery } from "@/features/boards/queries/useBoardPinsQuery";
import {
  useDeleteBoardMutation,
  useRemovePinFromBoardMutation,
} from "@/features/boards/queries/useBoardMutations";
import BoardFormDialog from "@/features/boards/ui/components/BoardFormDialog";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import StateView from "@/features/pins/ui/components/StateView";
import ConfirmDialog from "@/shared/components/ConfirmDialog";

const actionClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50";

const BoardPage = () => {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const boardQuery = useBoardQuery(boardId);
  const pinsQuery = useBoardPinsQuery(boardId, Boolean(boardQuery.data));
  const deleteBoardMutation = useDeleteBoardMutation();
  const removePinMutation = useRemovePinFromBoardMutation();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removingPinId, setRemovingPinId] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLButtonElement>(null);

  const pins = pinsQuery.data ?? [];
  const {
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = pinsQuery;

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasNextPage || isFetchingNextPage || isFetchNextPageError) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    pins.length,
  ]);

  if (boardQuery.isPending) {
    return (
      <div
        aria-label="Loading board"
        aria-busy="true"
        className="mx-auto max-w-6xl py-6 sm:py-10"
      >
        <div className="skeleton-shimmer mb-6 h-10 w-24 rounded-[var(--radius-control)] border border-border" />
        <div className="border-b border-border pb-6">
          <div className="skeleton-shimmer h-9 w-56 rounded-[var(--radius-control)]" />
          <div className="skeleton-shimmer mt-3 h-4 w-80 max-w-full rounded-[var(--radius-control)]" />
          <div className="skeleton-shimmer mt-4 h-3 w-24 rounded-[var(--radius-control)]" />
        </div>
        <div className="mt-4">
          <PinGridSkeleton count={10} />
        </div>
      </div>
    );
  }

  const board = boardQuery.data;

  if (boardQuery.isError || !board) {
    const isNotFound =
      axios.isAxiosError(boardQuery.error) &&
      boardQuery.error.response?.status === 404;

    if (isNotFound || !boardQuery.isError) {
      return (
        <StateView
          icon={LayoutGrid}
          title="Board not found"
          description="This board doesn't exist or it's set to private."
          action={
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
              Go back
            </button>
          }
        />
      );
    }

    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Couldn't load board"
        description={getApiErrorMessage(
          boardQuery.error,
          "Check your connection and try again.",
        )}
        action={
          <button
            type="button"
            onClick={() => void boardQuery.refetch()}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
        }
      />
    );
  }

  const isOwner = Boolean(user && user._id === board.userId);

  const handleConfirmDelete = async () => {
    if (deleteBoardMutation.isPending) return;

    try {
      await deleteBoardMutation.mutateAsync(board._id);
      setDeleteOpen(false);
      toast.success("Board deleted");
      navigate(user ? `/u/${user.username}?tab=boards` : "/", {
        replace: true,
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete board. Try again."));
    }
  };

  const handleRemovePin = async (pinId: string) => {
    if (removingPinId === pinId) return;
    setRemovingPinId(pinId);

    try {
      await removePinMutation.mutateAsync({ boardId: board._id, pinId });
      toast.success("Removed from board");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't remove pin. Try again."));
    } finally {
      setRemovingPinId((current) => (current === pinId ? null : current));
    }
  };

  return (
    <section
      aria-label={board.name}
      className="mx-auto max-w-6xl py-6 sm:py-10"
    >
      <button
        type="button"
        onClick={() => navigate(-1)}
        className={`${actionClass} mb-6`}
      >
        <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
        Back
      </button>

      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
              Board
            </span>
            {board.isPrivate && (
              <span className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-foreground/30 bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground">
                <Lock size={11} strokeWidth={2} aria-hidden="true" />
                Private
              </span>
            )}
          </div>

          <h1 className="break-words font-display text-3xl font-extrabold tracking-[-0.04em] text-foreground sm:text-4xl">
            {board.name}
          </h1>

          {board.description && (
            <p className="mt-2.5 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {board.description}
            </p>
          )}

          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] tabular-nums text-subtle-foreground">
            {board.pinCount} {board.pinCount === 1 ? "pin" : "pins"}
          </p>
        </div>

        {isOwner && (
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className={actionClass}
            >
              <Pencil size={14} strokeWidth={2} aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              disabled={deleteBoardMutation.isPending}
              onClick={() => setDeleteOpen(true)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-foreground bg-surface px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:border-solid hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
              Delete
            </button>
          </div>
        )}
      </header>

      {pinsQuery.isPending ? (
        <div className="mt-4">
          <PinGridSkeleton count={10} />
        </div>
      ) : pinsQuery.isError && pins.length === 0 ? (
        <StateView
          icon={AlertCircle}
          tone="error"
          title="Couldn't load board pins"
          description={getApiErrorMessage(
            pinsQuery.error,
            "Check your connection and try again.",
          )}
          action={
            <button
              type="button"
              onClick={() => void pinsQuery.refetch()}
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
              Try again
            </button>
          }
        />
      ) : pins.length === 0 ? (
        <StateView
          icon={LayoutGrid}
          title="This board is empty."
          description={
            isOwner
              ? "Open any pin and click Save to add it here."
              : "No pins have been saved to this board yet."
          }
          action={
            isOwner ? (
              <Link
                to="/explore"
                className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
              >
                <Compass size={15} strokeWidth={2} aria-hidden="true" />
                Explore pins
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="mt-2">
          <PinGrid
            pins={pins}
            renderPinAction={
              isOwner
                ? (pin) => {
                    const isRemoving = removingPinId === pin._id;
                    return (
                      <button
                        type="button"
                        disabled={isRemoving}
                        onClick={() => void handleRemovePin(pin._id)}
                        aria-label={`Remove ${pin.title || "pin"} from board`}
                        title="Remove from board"
                        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background/95 text-foreground opacity-100 shadow-sm backdrop-blur-xs transition-all hover:bg-foreground hover:text-background focus-visible:opacity-100 disabled:cursor-not-allowed disabled:opacity-60 md:opacity-0 md:group-hover/tile:opacity-100"
                      >
                        {isRemoving ? (
                          <Loader2
                            size={14}
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <X size={14} strokeWidth={2.2} aria-hidden="true" />
                        )}
                      </button>
                    );
                  }
                : undefined
            }
          />

          {hasNextPage && (
            <div className="flex flex-col items-center gap-3.5 pb-10 pt-6">
              <button
                ref={loadMoreRef}
                type="button"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background px-7 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isFetchingNextPage ? "Loading more…" : "Load more"}
              </button>
              {isFetchNextPageError && (
                <div
                  role="alert"
                  className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-2.5 text-xs font-medium text-foreground"
                >
                  <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
                  <span>
                    {getApiErrorMessage(
                      pinsQuery.error,
                      "Could not load more. Click Load more to retry.",
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {isOwner && (
        <>
          <BoardFormDialog
            open={editOpen}
            board={board}
            onClose={() => setEditOpen(false)}
          />

          <ConfirmDialog
            open={deleteOpen}
            title="Delete this board?"
            description={`"${board.name}" and its saved pin links will be deleted. The pins themselves will not be deleted.`}
            confirmLabel="Delete board"
            isPending={deleteBoardMutation.isPending}
            onConfirm={() => void handleConfirmDelete()}
            onCancel={() => setDeleteOpen(false)}
          />
        </>
      )}
    </section>
  );
};

export default BoardPage;
