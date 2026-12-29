import { AlertCircle, LayoutGrid, Lock, RefreshCw } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useMyBoardsQuery } from "@/features/boards/queries/useMyBoardsQuery";
import { useUserBoardsQuery } from "@/features/users/queries/useUserBoardsQuery";
import StateView from "@/features/pins/ui/components/StateView";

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

  const query = isOwnProfile ? myBoardsQuery : publicBoardsQuery;
  const boards = query.data ?? [];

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

  if (boards.length === 0) {
    return (
      <StateView
        icon={LayoutGrid}
        title={isOwnProfile ? "No boards yet." : "No public boards."}
        description={
          isOwnProfile
            ? "Boards you create will appear here."
            : `@${username} doesn't have any public boards yet.`
        }
      />
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {boards.map((board) => (
        <article
          key={board._id}
          className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-border bg-background p-5"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-foreground">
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
          </div>

          <p className="border-t border-border pt-3 text-[11px] font-semibold uppercase tracking-[0.16em] tabular-nums text-subtle-foreground">
            {board.pinCount} {board.pinCount === 1 ? "pin" : "pins"}
          </p>
        </article>
      ))}
    </div>
  );
};

export default ProfileBoardsTab;
