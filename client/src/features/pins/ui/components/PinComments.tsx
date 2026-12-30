import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { CircleUserRound, MessageSquare, Trash2 } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import {
  useCreateCommentMutation,
  useDeleteCommentMutation,
  usePinCommentsQuery,
} from "@/features/pins/queries/usePinComments";

const MAX_COMMENT_LENGTH = 300;

interface PinCommentsProps {
  pinId: string;
  pinOwnerId: string;
}

const PinComments = ({ pinId, pinOwnerId }: PinCommentsProps) => {
  const { user, isAuthenticated } = useAuth();
  const [text, setText] = useState("");

  const commentsQuery = usePinCommentsQuery(pinId);
  const createMutation = useCreateCommentMutation(pinId);
  const deleteMutation = useDeleteCommentMutation(pinId);

  const comments =
    commentsQuery.data?.pages.flatMap((page) => page.comments) ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || createMutation.isPending) return;

    try {
      await createMutation.mutateAsync(trimmed);
      setText("");
      toast.success("Comment posted");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't post comment. Try again."));
    }
  };

  const handleDelete = async (commentId: string) => {
    if (deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(commentId);
      toast.success("Comment deleted");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Couldn't delete comment. Try again."),
      );
    }
  };

  return (
    <section
      aria-label="Comments"
      className="mt-12 rounded-[var(--radius-card)] border border-border bg-background p-5 sm:p-8"
    >
      <div className="mb-6 flex items-center gap-2.5 border-b border-border pb-4">
        <MessageSquare
          size={18}
          strokeWidth={1.8}
          className="text-foreground"
          aria-hidden="true"
        />
        <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-foreground">
          Comments
        </h2>
      </div>

      {isAuthenticated ? (
        <form onSubmit={(e) => void handleSubmit(e)} className="mb-8 space-y-3">
          <label htmlFor="pin-comment-input" className="sr-only">
            Add a comment
          </label>
          <textarea
            id="pin-comment-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_COMMENT_LENGTH}
            rows={2}
            placeholder="Write a comment..."
            className="w-full resize-none rounded-[var(--radius-control)] border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
          />
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs tabular-nums text-subtle-foreground">
              {text.length}/{MAX_COMMENT_LENGTH}
            </span>
            <button
              type="submit"
              disabled={!text.trim() || createMutation.isPending}
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMutation.isPending ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mb-8 rounded-[var(--radius-control)] border border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
          <Link
            to="/login"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      )}

      {commentsQuery.isPending ? (
        <div className="space-y-4">
          <div className="skeleton-shimmer h-16 w-full rounded-[var(--radius-control)]" />
          <div className="skeleton-shimmer h-16 w-full rounded-[var(--radius-control)]" />
        </div>
      ) : commentsQuery.isError ? (
        <p role="alert" className="text-sm text-muted-foreground">
          {getApiErrorMessage(commentsQuery.error, "Couldn't load comments.")}
        </p>
      ) : comments.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">
          No comments yet. Be the first to leave one.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {comments.map((comment) => {
            const canDelete =
              Boolean(user) &&
              (user!._id === comment.userId || user!._id === pinOwnerId);
            return (
              <li key={comment._id} className="flex items-start gap-3 py-4">
                {comment.author?.avatar ? (
                  <img
                    src={comment.author.avatar}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="mt-0.5 h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-border"
                  />
                ) : (
                  <CircleUserRound
                    size={28}
                    strokeWidth={1.6}
                    className="mt-0.5 shrink-0 text-subtle-foreground"
                    aria-hidden="true"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {comment.author ? (
                      <Link
                        to={`/u/${comment.author.username}`}
                        className="text-xs font-semibold text-foreground hover:underline"
                      >
                        {comment.author.name}
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-foreground">
                        Deleted user
                      </span>
                    )}
                    <span className="text-[11px] text-subtle-foreground">
                      {new Date(comment.createdAt).toLocaleDateString(
                        undefined,
                        { dateStyle: "medium" },
                      )}
                    </span>
                  </div>
                  {/* Plain text only: JSX escapes HTML automatically */}
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                    {comment.text}
                  </p>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => void handleDelete(comment._id)}
                    aria-label="Delete comment"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-subtle-foreground transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
                  >
                    <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {commentsQuery.hasNextPage && (
        <div className="mt-6 text-center">
          <button
            type="button"
            disabled={commentsQuery.isFetchingNextPage}
            onClick={() => void commentsQuery.fetchNextPage()}
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background px-5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background disabled:opacity-50"
          >
            {commentsQuery.isFetchingNextPage ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </section>
  );
};

export default PinComments;
