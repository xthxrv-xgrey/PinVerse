import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import axios from "axios";
import { toast } from "sonner";
import { AlertCircle, Loader2, Lock, X } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import type { Board } from "@/features/boards/api/boards.api";
import {
  useCreateBoardMutation,
  useUpdateBoardMutation,
} from "@/features/boards/queries/useBoardMutations";
import {
  BOARD_LIMITS,
  validateBoardFields,
  type BoardFieldErrors,
} from "@/features/boards/utils/boardValidation";

interface BoardFormDialogProps {
  open: boolean;
  board?: Board | null;
  onClose: () => void;
  onSuccess?: (board: Board) => void;
}

const inputClass =
  "h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background";

interface BoardFormInnerProps {
  board?: Board | null;
  onClose: () => void;
  onSuccess?: (board: Board) => void;
}

const BoardFormInner = ({ board, onClose, onSuccess }: BoardFormInnerProps) => {
  const isEditing = Boolean(board);
  const titleId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const createMutation = useCreateBoardMutation();
  const updateMutation = useUpdateBoardMutation();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const [name, setName] = useState(board?.name ?? "");
  const [description, setDescription] = useState(board?.description ?? "");
  const [isPrivate, setIsPrivate] = useState(board?.isPrivate ?? false);
  const [fieldErrors, setFieldErrors] = useState<BoardFieldErrors>({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    nameInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isSaving, onClose]);

  const normalizedName = name.trim();
  const normalizedDescription = description.trim();
  const isDirty = isEditing
    ? normalizedName !== board!.name ||
      normalizedDescription !== (board!.description ?? "") ||
      isPrivate !== board!.isPrivate
    : normalizedName.length > 0;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving) return;

    const errors = validateBoardFields({ name, description });
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    try {
      if (isEditing && board) {
        const payload: {
          name?: string;
          description?: string;
          isPrivate?: boolean;
        } = {};
        if (normalizedName !== board.name) payload.name = normalizedName;
        if (normalizedDescription !== (board.description ?? "")) {
          payload.description = normalizedDescription;
        }
        if (isPrivate !== board.isPrivate) payload.isPrivate = isPrivate;

        if (Object.keys(payload).length === 0) {
          onClose();
          return;
        }

        const updated = await updateMutation.mutateAsync({
          boardId: board._id,
          payload,
        });
        toast.success("Board updated");
        onSuccess?.(updated);
        onClose();
      } else {
        const created = await createMutation.mutateAsync({
          name: normalizedName,
          description: normalizedDescription,
          isPrivate,
        });
        toast.success("Board created");
        onSuccess?.(created);
        onClose();
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setFieldErrors({ name: "You already have a board with this name" });
        return;
      }

      const message = getApiErrorMessage(
        err,
        isEditing
          ? "Couldn't update board. Please try again."
          : "Couldn't create board. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={() => !isSaving && onClose()}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-[var(--radius-card)] border border-foreground bg-background p-6 shadow-[0_24px_60px_rgba(0,0,0,0.2)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
              {isEditing ? "Edit" : "New"} Board
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-xl font-extrabold tracking-[-0.03em] text-foreground"
            >
              {isEditing ? "Edit board" : "Create a board"}
            </h2>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-5 space-y-4"
          noValidate
        >
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="board-name"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Name
              </label>
              <span className="text-[11px] tabular-nums text-subtle-foreground">
                {name.length}/{BOARD_LIMITS.nameMax}
              </span>
            </div>
            <input
              ref={nameInputRef}
              id="board-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              maxLength={BOARD_LIMITS.nameMax}
              placeholder="e.g. Architecture, Outfits..."
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "board-name-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.name && (
              <p
                id="board-name-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="board-description"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Description
              </label>
              <span className="text-[11px] tabular-nums text-subtle-foreground">
                {description.length}/{BOARD_LIMITS.descriptionMax}
              </span>
            </div>
            <textarea
              id="board-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                }
              }}
              maxLength={BOARD_LIMITS.descriptionMax}
              placeholder="Optional note about this board..."
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={
                fieldErrors.description ? "board-description-error" : undefined
              }
              className="w-full resize-none rounded-[var(--radius-control)] border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background"
            />
            {fieldErrors.description && (
              <p
                id="board-description-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
                {fieldErrors.description}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border border-border bg-surface p-3.5 transition-colors hover:border-foreground/50">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-foreground"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                <Lock size={12} strokeWidth={2} aria-hidden="true" />
                Keep this board private
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Only you can see this board and its pins.
              </span>
            </span>
          </label>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-xs font-medium text-foreground"
            >
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || (isEditing && !isDirty)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-secondary disabled:text-subtle-foreground"
            >
              {isSaving && (
                <Loader2
                  size={14}
                  className="animate-spin"
                  aria-hidden="true"
                />
              )}
              {isSaving
                ? "Saving…"
                : isEditing
                  ? "Save changes"
                  : "Create board"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BoardFormDialog = ({
  open,
  board,
  onClose,
  onSuccess,
}: BoardFormDialogProps) => {
  if (!open) return null;

  return (
    <BoardFormInner
      key={board?._id ?? "create"}
      board={board}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
};

export default BoardFormDialog;
