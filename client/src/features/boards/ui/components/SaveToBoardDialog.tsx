import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  AlertCircle,
  Bookmark,
  Check,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import type { Board } from "@/features/boards/api/boards.api";
import { useMyBoardsForPinQuery } from "@/features/boards/queries/useMyBoardsForPinQuery";
import {
  useCreateBoardMutation,
  useRemovePinFromBoardMutation,
  useSavePinToBoardMutation,
} from "@/features/boards/queries/useBoardMutations";
import {
  BOARD_LIMITS,
  validateBoardFields,
} from "@/features/boards/utils/boardValidation";

interface SaveToBoardDialogProps {
  open: boolean;
  pinId: string;
  onClose: () => void;
}

const SaveToBoardInner = ({
  pinId,
  onClose,
}: {
  pinId: string;
  onClose: () => void;
}) => {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const boardsQuery = useMyBoardsForPinQuery(pinId, true);
  const saveMutation = useSavePinToBoardMutation();
  const removeMutation = useRemovePinFromBoardMutation();
  const createBoardMutation = useCreateBoardMutation();

  const [pendingBoardId, setPendingBoardId] = useState<string | null>(null);
  const [creatingOpen, setCreatingOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrivate, setNewPrivate] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const boards = boardsQuery.data ?? [];

  const handleToggleBoard = async (board: Board) => {
    if (pendingBoardId === board._id) return;
    setPendingBoardId(board._id);

    try {
      if (board.hasPin) {
        await removeMutation.mutateAsync({ boardId: board._id, pinId });
        toast.success(`Removed from ${board.name}`);
      } else {
        await saveMutation.mutateAsync({ boardId: board._id, pinId });
        toast.success(`Saved to ${board.name}`);
      }
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          board.hasPin
            ? "Couldn't remove pin. Try again."
            : "Couldn't save pin. Try again.",
        ),
      );
    } finally {
      setPendingBoardId((current) => (current === board._id ? null : current));
    }
  };

  const handleCreateAndSave = async (event: FormEvent) => {
    event.preventDefault();
    if (createBoardMutation.isPending || saveMutation.isPending) return;

    const errors = validateBoardFields({ name: newName, description: "" });
    if (errors.name) {
      setCreateError(errors.name);
      return;
    }

    setCreateError("");

    try {
      const board = await createBoardMutation.mutateAsync({
        name: newName.trim(),
        isPrivate: newPrivate,
      });

      await saveMutation.mutateAsync({ boardId: board._id, pinId });
      setNewName("");
      setNewPrivate(false);
      setCreatingOpen(false);
      toast.success(`Created "${board.name}" and saved pin`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setCreateError("You already have a board with this name");
        return;
      }

      const message = getApiErrorMessage(
        err,
        "Couldn't create board. Please try again.",
      );
      setCreateError(message);
      toast.error(message);
    }
  };

  const isCreating = createBoardMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col rounded-[var(--radius-card)] border border-foreground bg-background shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
              Save Pin
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-xl font-extrabold tracking-[-0.03em] text-foreground"
            >
              Save to board
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {boardsQuery.isPending ? (
            <div aria-label="Loading boards" className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="skeleton-shimmer h-14 w-full rounded-[var(--radius-control)] border border-border"
                />
              ))}
            </div>
          ) : boardsQuery.isError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-[var(--radius-control)] border border-foreground border-t-4 bg-background px-5 py-8 text-center"
            >
              <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
              <p className="text-sm font-medium text-muted-foreground">
                {getApiErrorMessage(
                  boardsQuery.error,
                  "Couldn't load your boards.",
                )}
              </p>
              <button
                type="button"
                onClick={() => void boardsQuery.refetch()}
                className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
              >
                <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : boards.length === 0 ? (
            <div className="rounded-[var(--radius-control)] border border-dashed border-foreground/30 bg-surface px-5 py-8 text-center">
              <Bookmark
                size={22}
                strokeWidth={1.8}
                aria-hidden="true"
                className="mx-auto text-foreground"
              />
              <p className="mt-3 font-display text-base font-bold text-foreground">
                No boards yet.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create your first board below to save this pin.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {boards.map((board) => {
                const isSaved = Boolean(board.hasPin);
                const isBusy = pendingBoardId === board._id;

                return (
                  <li
                    key={board._id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-background px-4 py-3 transition-colors hover:border-foreground/50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {board.name}
                        </span>
                        {board.isPrivate && (
                          <Lock
                            size={12}
                            strokeWidth={2}
                            aria-label="Private board"
                            className="shrink-0 text-subtle-foreground"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] tabular-nums text-subtle-foreground">
                        {board.pinCount} {board.pinCount === 1 ? "pin" : "pins"}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      aria-pressed={isSaved}
                      onClick={() => void handleToggleBoard(board)}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        isSaved
                          ? "border-foreground bg-foreground text-background hover:bg-accent-hover"
                          : "border-foreground bg-background text-foreground hover:bg-foreground hover:text-background"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2
                          size={13}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : isSaved ? (
                        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                      ) : null}
                      {isSaved ? "Saved" : "Save"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-border px-6 py-4">
          {creatingOpen ? (
            <form
              onSubmit={(e) => void handleCreateAndSave(e)}
              className="space-y-3"
              noValidate
            >
              <div>
                <label
                  htmlFor="quick-board-name"
                  className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground"
                >
                  <span>New board name</span>
                  <span className="tabular-nums text-subtle-foreground">
                    {newName.length}/{BOARD_LIMITS.nameMax}
                  </span>
                </label>
                <input
                  id="quick-board-name"
                  type="text"
                  autoFocus
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (createError) setCreateError("");
                  }}
                  maxLength={BOARD_LIMITS.nameMax}
                  placeholder="Board name..."
                  aria-invalid={Boolean(createError)}
                  className="h-10 w-full rounded-[var(--radius-control)] border border-border bg-surface px-3.5 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background"
                />
                {createError && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
                  >
                    <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
                    {createError}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={newPrivate}
                  onChange={(e) => setNewPrivate(e.target.checked)}
                  className="h-4 w-4 accent-foreground"
                />
                <Lock size={12} strokeWidth={2} aria-hidden="true" />
                Private board
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => {
                    setCreatingOpen(false);
                    setCreateError("");
                  }}
                  className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-border bg-background px-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || newName.trim().length === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCreating && (
                    <Loader2
                      size={13}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  Create & save
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setCreatingOpen(true)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-foreground bg-surface text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-solid hover:bg-foreground hover:text-background"
            >
              <Plus size={14} strokeWidth={2} aria-hidden="true" />
              Create new board
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const SaveToBoardDialog = ({
  open,
  pinId,
  onClose,
}: SaveToBoardDialogProps) => {
  if (!open) return null;
  return <SaveToBoardInner pinId={pinId} onClose={onClose} />;
};

export default SaveToBoardDialog;
