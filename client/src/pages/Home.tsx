import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { AlertCircle, ImagePlus, RefreshCw } from 'lucide-react';

import PinGrid from '@/components/PinGrid';
import PinGridSkeleton from '@/components/PinGridSkeleton';
import StateView from '@/components/StateView';
import { useFeed } from '@/features/pins/hooks/useFeed';

const Home = () => {
  const feed = useFeed();
  const loadMoreRef = useRef<HTMLButtonElement>(null);
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = feed;

  const pins = feed.data?.pages.flatMap((page) => page.pins) ?? [];

  useEffect(() => {
    const node = loadMoreRef.current;

    if (!node || !hasNextPage || isFetchNextPageError) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isFetchingNextPage) {
        void fetchNextPage();
      }
    });

    observer.observe(node);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  if (feed.isPending) {
    return <PinGridSkeleton count={18} />;
  }

  if (feed.isError && pins.length === 0) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Couldn't load the feed"
        description="Something got in the way of fetching pins. Check your connection and try again."
        action={
          <button
            type="button"
            onClick={() => void feed.refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-surface transition-opacity duration-150 hover:opacity-90"
          >
            <RefreshCw size={15} />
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
        title="Your gallery is waiting"
        description="No pins have been shared yet. Upload the first image to kick off the board."
        action={
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
          >
            <ImagePlus size={16} />
            Create a pin
          </Link>
        }
      />
    );
  }

  return (
    <section aria-label="Home feed">
      <PinGrid pins={pins} />

      {hasNextPage && (
        <div className="flex flex-col items-center gap-3 pb-6 pt-4">
          <button
            ref={loadMoreRef}
            type="button"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-medium text-foreground shadow-xs transition-colors duration-150 hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetchingNextPage && (
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-accent"
              />
            )}
            {isFetchingNextPage ? 'Loading more…' : 'Load more'}
          </button>

          {isFetchNextPageError && (
            <p className="text-sm text-destructive">
              Could not load more pins. Click above to retry.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default Home;
