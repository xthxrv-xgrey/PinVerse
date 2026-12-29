import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { AlertCircle, ArrowUpRight, ImagePlus, RefreshCw } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useUserPinsQuery } from "@/features/users/queries/useUserPinsQuery";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import StateView from "@/features/pins/ui/components/StateView";

interface ProfilePinsTabProps {
  username: string;
  isOwnProfile: boolean;
}

const ProfilePinsTab = ({ username, isOwnProfile }: ProfilePinsTabProps) => {
  const {
    data: pins = [],
    isPending,
    isError,
    error,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useUserPinsQuery(username);

  const loadMoreRef = useRef<HTMLButtonElement>(null);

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

  if (isPending) {
    return (
      <div className="mt-4">
        <PinGridSkeleton count={10} />
      </div>
    );
  }

  if (isError && pins.length === 0) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Couldn't load pins"
        description={getApiErrorMessage(
          error,
          "Check your connection and try again.",
        )}
        action={
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
        }
      />
    );
  }

  if (pins.length === 0) {
    return (
      <StateView
        icon={ImagePlus}
        title={isOwnProfile ? "No pins yet." : "Nothing posted yet."}
        description={
          isOwnProfile
            ? "Upload your first frame and start building your gallery."
            : `@${username} hasn't uploaded any pins yet.`
        }
        action={
          isOwnProfile ? (
            <Link
              to="/create"
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              Create a pin
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="mt-2">
      <PinGrid pins={pins} />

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
                  error,
                  "Could not load more. Click Load more to retry.",
                )}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePinsTab;
