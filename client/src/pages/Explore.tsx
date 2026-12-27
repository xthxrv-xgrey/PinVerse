import { Link, useSearchParams } from 'react-router';
import { AlertCircle, Compass, RefreshCw, SearchX, Sparkles } from 'lucide-react';

import PinGrid from '@/components/PinGrid';
import PinGridSkeleton from '@/components/PinGridSkeleton';
import StateView from '@/components/StateView';
import { useSearchPins } from '@/features/pins/hooks/useSearchPins';
import { getErrorMessage } from '@/lib/api-error';

const SUGGESTED_SEARCHES = [
  'minimalist interiors',
  'neon street photography',
  'vintage posters',
  'brutalist architecture',
  'botanical art',
  'analog film',
  'ceramic craft',
  'desert landscapes',
];

const SuggestionChips = ({ activeQuery }: { activeQuery?: string }) => (
  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
    {SUGGESTED_SEARCHES.map((term) => {
      const isActive = activeQuery?.toLowerCase() === term.toLowerCase();

      return (
        <Link
          key={term}
          to={`/explore?q=${encodeURIComponent(term)}`}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
            isActive
              ? 'border-accent bg-accent text-accent-foreground'
              : 'border-border bg-surface text-foreground hover:border-foreground/25 hover:bg-hover'
          }`}
        >
          {term}
        </Link>
      );
    })}
  </div>
);

const Explore = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q')?.trim() ?? '';
  const search = useSearchPins(q);

  if (q.length === 0) {
    return (
      <section className="mx-auto max-w-4xl px-2 py-14 sm:py-20">
        <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent sm:justify-start">
          <Sparkles size={14} />
          AI Image Search
        </div>

        <h1
          className="text-center text-4xl font-extrabold tracking-tight text-foreground sm:text-left sm:text-5xl md:text-6xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Search by mood, light, or idea.
        </h1>

        <p className="mt-4 max-w-xl text-center text-base leading-relaxed text-muted-foreground sm:text-left sm:text-lg">
          Describe what you want to see in natural language, or jump straight into a curated visual
          thread below.
        </p>

        <div className="mt-8">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-left">
            Try searching for
          </p>
          <SuggestionChips />
        </div>
      </section>
    );
  }

  if (q.length > 200) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Query is a little too long"
        description="Search queries must be 200 characters or fewer."
        action={
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover"
          >
            <Compass size={15} />
            Back to Explore
          </Link>
        }
      />
    );
  }

  const pins = search.data?.pins ?? [];

  return (
    <section className="mx-auto max-w-[1920px]">
      <header className="px-1 pb-2 pt-5 sm:pt-7">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
          <Sparkles size={13} />
          Semantic Search
        </div>

        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <h1
            className="break-words text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            “{q}”
          </h1>

          {!search.isLoading && !search.isError && (
            <span className="text-sm font-medium text-muted-foreground">
              {pins.length} {pins.length === 1 ? 'result' : 'results'}
            </span>
          )}
        </div>

        <div className="hide-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {SUGGESTED_SEARCHES.map((term) => {
            const isActive = q.toLowerCase() === term.toLowerCase();

            return (
              <Link
                key={term}
                to={`/explore?q=${encodeURIComponent(term)}`}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                  isActive
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border bg-surface text-muted-foreground hover:border-foreground/20 hover:bg-hover hover:text-foreground'
                }`}
              >
                {term}
              </Link>
            );
          })}
        </div>
      </header>

      {search.isLoading ? (
        <PinGridSkeleton count={12} />
      ) : search.isError ? (
        <StateView
          icon={AlertCircle}
          tone="error"
          title="Search couldn't finish"
          description={getErrorMessage(search.error, 'Something went wrong while searching pins.')}
          action={
            <button
              type="button"
              onClick={() => void search.refetch()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-surface transition-opacity duration-150 hover:opacity-90"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          }
        />
      ) : pins.length === 0 ? (
        <StateView
          icon={SearchX}
          title="No matches found"
          description={`Nothing matched “${q}”. Try a broader phrase or pick one of the suggestions above.`}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover"
            >
              Browse Home feed
            </Link>
          }
        />
      ) : (
        <PinGrid pins={pins} />
      )}
    </section>
  );
};

export default Explore;
