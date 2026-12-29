import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import {
  AlertCircle,
  LayoutGrid,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import type { Board } from "@/features/boards/api/boards.api";
import { useMyBoardsQuery } from "@/features/boards/queries/useMyBoardsQuery";
import { useDeleteBoardMutation } from "@/features/boards/queries/useBoardMutations";
import BoardFormDialog from "@/features/boards/ui/components/BoardFormDialog";
import { useUserBoardsQuery } from "@/features/users/queries/useUserBoardsQuery";
import StateView from "@/features/pins/ui/components/StateView";
import ConfirmDialog from "@/shared/components/ConfirmDialog";

interface ProfileBoardsTabProps {
  username: string;
  isOwnProfile: boolean;
}

const ProfileBoardsTab = ({
  username,
  isOwnProfile,
}: ProfileBoardsTabProps) => {
  const myBoardsQuery = useMyBoardsQuery(isOwnProfile);
  const publicBoardsQuery = useUserBoardsQuery(username, !isOwnProfile);
  const deleteMutation = useDeleteBoardMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [deletingBoard, setDeletingBoard] = useState<Board | null>(null);

  const query = isOwnProfile ? myBoardsQuery : publicBoardsQuery;
  const boards = query.data ?? [];

  const openCreate = () => {
    setEditingBoard(null);
    setFormOpen(true);
  };

  const openEdit = (board: Board) => {
    setEditingBoard(board);
    setFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBoard || deleteMutation.isPending) return;

    try {
      await deleteMutation.mutateAsync(deletingBoard._id);
      toast.success("Board deleted");
      setDeletingBoard(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete board. Try again."));
    }
  };

  if (query.isPending) {
    return (
      <div
        aria-label="Loading boards"
        aria-busy="true"
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-[var(--radius-card)] border border-border bg-background p-5"
          >
            <div className="skeleton-shimmer h-5 w-2/3 rounded-[var(--radius-control)]" />
            <div className="skeleton-shimmer mt-3 h-4 w-full rounded-[var(--radius-control)]" />
            <div className="skeleton-shimmer mt-5 h-3 w-20 rounded-[var(--radius-control)]" />
          </div>
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Couldn't load boards"
        description={getApiErrorMessage(
          query.error,
          "Check your connection and try again.",
        )}
        action={
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
        }
      />
    );
  }

  return (
    <div className="mt-6">
      {isOwnProfile && boards.length > 0 && (
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] tabular-nums text-subtle-foreground">
            {boards.length} {boards.length === 1 ? "board" : "boards"}
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
          >
            <Plus size={14} strokeWidth={2} aria-hidden="true" />
            New board
          </button>
        </div>
      )}

      {boards.length === 0 ? (
        <StateView
          icon={LayoutGrid}
          title={isOwnProfile ? "No boards yet." : "No public boards."}
          description={
            isOwnProfile
              ? "Organize pins into collections you can keep private or share."
              : `@${username} doesn't have any public boards yet.`
          }
          action={
            isOwnProfile ? (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
              >
                <Plus size={15} strokeWidth={2} aria-hidden="true" />
                Create a board
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <article
              key={board._id}
              className="group flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-border bg-background p-5 transition-colors hover:border-foreground"
            >
              <Link
                to={`/board/${board._id}`}
                className="block flex-1 rounded-[var(--radius-control)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-foreground group-hover:underline group-hover:underline-offset-4">
                    {board.name}
                  </h2>

                  {board.isPrivate && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] border border-foreground/30 bg-surface px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground">
                      <Lock size={11} strokeWidth={2} aria-hidden="true" />
                      Private
                    </span>
                  )}
                </div>

                {board.description && (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {board.description}
                  </p>
                )}
              </Link>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <Link
                  to={`/board/${board._id}`}
                  className="text-[11px] font-semibold uppercase tracking-[0.16em] tabular-nums text-subtle-foreground transition-colors hover:text-foreground"
                >
                  {board.pinCount} {board.pinCount === 1 ? "pin" : "pins"}
                </Link>

                {isOwnProfile && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(board)}
                      aria-label={`Edit ${board.name}`}
                      title="Edit board"
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-muted-foreground transition-colors hover:border-foreground hover:bg-surface hover:text-foreground"
                    >
                      <Pencil size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBoard(board)}
                      aria-label={`Delete ${board.name}`}
                      title="Delete board"
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-muted-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                    >
                      <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {isOwnProfile && (
        <>
          <BoardFormDialog
            open={formOpen}
            board={editingBoard}
            onClose={() => {
              setFormOpen(false);
              setEditingBoard(null);
            }}
          />

          <ConfirmDialog
            open={deletingBoard !== null}
            title="Delete this board?"
            description={`"${deletingBoard?.name ?? ""}" and its saved pin links will be deleted. The pins themselves will not be deleted.`}
            confirmLabel="Delete board"
            isPending={deleteMutation.isPending}
            onConfirm={() => void handleConfirmDelete()}
            onCancel={() => setDeletingBoard(null)}
          />
        </>
      )}
    </div>
  );
};

export default ProfileBoardsTab;
