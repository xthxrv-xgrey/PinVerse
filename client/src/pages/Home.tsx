import { useEffect, useRef } from 'react';

import PinGrid from '@/components/PinGrid';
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
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Loading pins...</p>
      </div>
    );
  }

  if (feed.isError && pins.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-red-500">Unable to load the feed.</p>
        <button
          type="button"
          onClick={() => void feed.refetch()}
          className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (pins.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">No pins yet. Be the first to create one.</p>
      </div>
    );
  }

  return (
    <div>
      <PinGrid pins={pins} />

      {feed.hasNextPage && (
        <div className="flex justify-center pb-8">
          <button
            ref={loadMoreRef}
            type="button"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-full bg-black px-5 py-2 text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}

      {isFetchNextPageError && (
        <p className="pb-8 text-center text-red-500">Could not load more pins.</p>
      )}
    </div>
  );
};

export default Home;
