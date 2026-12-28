import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { AlertCircle, ImagePlus, RefreshCw } from "lucide-react";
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
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm"
            >
              <RefreshCw size={15} />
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
        title="Your gallery is waiting"
        description="Upload the first image to kick off the board."
        action={
          <Link
            to="/create"
            className="rounded-full border px-5 py-2.5 text-sm"
          >
            Create a pin
          </Link>
        }
      />
    );
  }

  return (
    <section aria-label="Home feed">
      <PinGrid pins={pins} />

      {hasMore && (
        <div className="flex flex-col items-center gap-3 pb-6 pt-4">
          <button
            ref={loadMoreRef}
            type="button"
            onClick={loadFeed}
            disabled={feedLoading}
            className="rounded-full border px-6 py-2.5 text-sm disabled:opacity-60"
          >
            {feedLoading ? "Loading more…" : "Load more"}
          </button>
          {feedError && (
            <p className="text-sm text-red-600">
              Could not load more. Click to retry.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default Home;
