import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { AlertCircle, ArrowUpRight, ImagePlus, RefreshCw } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { BRAND_NAME, BRAND_TAGLINE } from "@/shared/components/BrandLogo";
import { useFeedQuery } from "../../queries/useFeedQuery";
import StateView from "../components/StateView";
import PinGridSkeleton from "../components/PinGridSkeleton";
import PinGrid from "../components/PinGrid";

const Home = () => {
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
  } = useFeedQuery();
  const loadMoreRef = useRef<HTMLButtonElement>(null);

  // Load next pages when the sentinel button scrolls near the viewport.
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
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, pins.length]);

  const masthead = (
    <header className="mb-3 border-b border-border pb-3 pt-4 md:mb-4 md:pb-4 md:pt-6">
      <h1 className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] text-foreground md:text-5xl">
        {BRAND_NAME}
        <span className="text-subtle-foreground">.</span>
      </h1>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground md:mt-2 md:text-sm">
        {BRAND_TAGLINE}
      </p>
    </header>
  );

  if (isPending) {
    return (
      <section aria-label="Home feed">
        {masthead}
        <PinGridSkeleton count={18} />
      </section>
    );
  }

  if (isError && pins.length === 0) {
    return (
      <section aria-label="Home feed">
        {masthead}
        <StateView
          icon={AlertCircle}
          tone="error"
          title="Couldn't load the feed"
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
      </section>
    );
  }

  if (pins.length === 0) {
    return (
      <section aria-label="Home feed">
        {masthead}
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
      </section>
    );
  }

  return (
    <section aria-label="Home feed">
      {masthead}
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
    </section>
  );
};

export default Home;
