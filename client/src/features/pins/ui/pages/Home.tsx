import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { AlertCircle, ArrowUpRight, ImagePlus, RefreshCw } from "lucide-react";
import { usePins } from "../../hooks/usePins";
import StateView from "../components/StateView";
import PinGridSkeleton from "../components/PinGridSkeleton";
import PinGrid from "../components/PinGrid";

const Home = () => {
  const {
    feed: pins,
    nextCursor,
    feedDone,
    feedLoading,
    feedError,
    loadFeed,
  } = usePins();
  const loadMoreRef = useRef<HTMLButtonElement>(null);
  const hasMore = !feedDone;

  // first page
  useEffect(() => {
    if (!nextCursor && !feedDone && !feedError) loadFeed();
  }, [nextCursor, feedDone, feedError, loadFeed]);

  // next pages, when the button scrolls near the screen
  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore || feedLoading || feedError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadFeed();
      },
      { rootMargin: "400px" }, // start before the user reaches the end
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, feedLoading, feedError, loadFeed, pins.length]);

  if (pins.length === 0) {
    if (feedError) {
      return (
        <StateView
          icon={AlertCircle}
          tone="error"
          title="Couldn't load the feed"
          description="Check your connection and try again."
          action={
            <button
              type="button"
              onClick={loadFeed}
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
              Try again
            </button>
          }
        />
      );
    }

    if (!feedDone) return <PinGridSkeleton count={18} />;

    return (
      <StateView
        icon={ImagePlus}
        title="The wall is blank."
        description="Good eye. Pin the first frame and set the tone."
        action={
          <Link
            to="/create"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            Create a pin
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        }
      />
    );
  }

  return (
    <section aria-label="Home feed">
      <PinGrid pins={pins} />

      {hasMore && (
        <div className="flex flex-col items-center gap-3.5 pb-10 pt-6">
          <button
            ref={loadMoreRef}
            type="button"
            onClick={loadFeed}
            disabled={feedLoading}
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background px-7 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {feedLoading ? "Loading more…" : "Load more"}
          </button>
          {feedError && (
            <div
              role="alert"
              className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-2.5 text-xs font-medium text-foreground"
            >
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
              <span>Could not load more. Click Load more to retry.</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default Home;
