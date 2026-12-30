import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { CircleUserRound, Lock, UserCheck, UserPlus, X } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import type { FollowListUser } from "@/features/users/api/users.api";
import { useFollowListQuery } from "../../queries/useFollowListQuery";
import { useToggleFollowMutation } from "../../queries/useUserMutations";

interface FollowListDialogProps {
  open: boolean;
  username: string;
  kind: "followers" | "following";
  onClose: () => void;
}

const FollowListRow = ({
  item,
  onNavigate,
}: {
  item: FollowListUser;
  onNavigate: () => void;
}) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toggleFollow = useToggleFollowMutation(item.username);

  const isMe =
    Boolean(user) &&
    user!.username.toLowerCase() === item.username.toLowerCase();

  const handleToggle = async () => {
    if (!isAuthenticated) {
      onNavigate();
      toast.info("Please sign in to follow users.", {
        action: { label: "Sign in", onClick: () => navigate("/login") },
      });
      return;
    }

    try {
      await toggleFollow.mutateAsync(!item.followedByMe);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Couldn't update follow status. Try again."),
      );
    }
  };

  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <Link
        to={`/u/${item.username}`}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        {item.avatar ? (
          <img
            src={item.avatar}
            alt=""
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <CircleUserRound
            size={36}
            strokeWidth={1.5}
            className="shrink-0 text-subtle-foreground"
            aria-hidden="true"
          />
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {item.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            @{item.username}
          </p>
        </div>
      </Link>

      {!isMe && (
        <button
          type="button"
          onClick={() => void handleToggle()}
          aria-pressed={item.followedByMe}
          className={
            item.followedByMe
              ? "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-foreground bg-background px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              : "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent-hover"
          }
        >
          {item.followedByMe ? (
            <>
              <UserCheck size={12} strokeWidth={2} aria-hidden="true" />
              Following
            </>
          ) : (
            <>
              <UserPlus size={12} strokeWidth={2} aria-hidden="true" />
              Follow
            </>
          )}
        </button>
      )}
    </li>
  );
};

const FollowListDialog = ({
  open,
  username,
  kind,
  onClose,
}: FollowListDialogProps) => {
  const query = useFollowListQuery(username, kind, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const users = query.data?.pages.flatMap((p) => p.users) ?? [];
  const errorStatus = (query.error as { response?: { status?: number } } | null)
    ?.response?.status;
  const isPrivate = errorStatus === 403;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={kind === "followers" ? "Followers" : "Following"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-[var(--radius-card)] border border-foreground bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-extrabold tracking-[-0.02em] text-foreground capitalize">
            {kind}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {query.isPending ? (
            <div className="space-y-3 py-2">
              <div className="skeleton-shimmer h-12 w-full rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-12 w-full rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-12 w-full rounded-[var(--radius-control)]" />
            </div>
          ) : isPrivate ? (
            <div className="flex flex-col items-center gap-2.5 py-12 text-center">
              <Lock
                size={24}
                strokeWidth={1.7}
                className="text-subtle-foreground"
                aria-hidden="true"
              />
              <p className="font-display text-base font-bold text-foreground">
                This list is private.
              </p>
              <p className="text-xs text-muted-foreground">
                Only @{username} can view their {kind} list.
              </p>
            </div>
          ) : query.isError ? (
            <p role="alert" className="py-8 text-center text-sm text-muted-foreground">
              {getApiErrorMessage(query.error, `Couldn't load ${kind}.`)}
            </p>
          ) : users.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {kind === "followers"
                ? "No followers yet."
                : "Not following anyone yet."}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {users.map((item) => (
                <FollowListRow
                  key={item.username}
                  item={item}
                  onNavigate={onClose}
                />
              ))}
            </ul>
          )}

          {query.hasNextPage && (
            <div className="py-3 text-center">
              <button
                type="button"
                disabled={query.isFetchingNextPage}
                onClick={() => void query.fetchNextPage()}
                className="inline-flex h-9 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
              >
                {query.isFetchingNextPage ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowListDialog;
