import { Link } from "react-router";
import { AlertCircle, CircleUserRound, RefreshCw, Users } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useSearchUsersQuery } from "@/features/users/queries/useSearchUsersQuery";

interface ExplorePeopleResultsProps {
  query: string;
}

const ExplorePeopleResults = ({ query }: ExplorePeopleResultsProps) => {
  const trimmed = query.trim();
  const { data: users = [], isPending, isError, error, refetch } =
    useSearchUsersQuery(trimmed);

  if (!trimmed) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-foreground/30 bg-surface px-5 py-12 text-center">
        <Users
          size={28}
          strokeWidth={1.6}
          className="mb-3 text-subtle-foreground"
          aria-hidden="true"
        />
        <p className="text-sm text-muted-foreground">
          Type at least 1 character to search people by username.
        </p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="skeleton-shimmer h-20 rounded-[var(--radius-card)] border border-border"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-[var(--radius-control)] border border-foreground border-t-4 bg-background px-6 py-12 text-center"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-foreground text-background">
          <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          {getApiErrorMessage(error, "Couldn't search users. Please try again.")}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
        >
          <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-foreground/30 bg-surface px-5 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-foreground">
          <Users size={22} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          No users found.
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          No usernames start with "{trimmed}". Try a different prefix.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">
          People
        </h2>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle-foreground">
          {users.length} {users.length === 1 ? "user" : "users"}
        </span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((person) => (
          <li key={person.username}>
            <Link
              to={`/u/${person.username}`}
              className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-border bg-background p-4 transition-colors duration-150 hover:border-foreground hover:bg-surface"
            >
              {person.avatar ? (
                <img
                  src={person.avatar}
                  alt={`${person.name}'s avatar`}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-border"
                />
              ) : (
                <CircleUserRound
                  size={44}
                  strokeWidth={1.5}
                  className="shrink-0 text-subtle-foreground"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {person.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  @{person.username}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default ExplorePeopleResults;
