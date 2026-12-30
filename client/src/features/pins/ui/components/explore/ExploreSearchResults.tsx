import { useState } from "react";
import { Link } from "react-router";
import { AlertCircle, ArrowRight, RefreshCw, Search, X } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useSearchPinsQuery } from "@/features/pins/queries/useSearchPinsQuery";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import { BrandLockup } from "@/shared/components/BrandLogo";
import ExplorePeopleResults from "./ExplorePeopleResults";
import ExploreTags from "./ExploreTags";

type SearchTab = "pins" | "people";

interface ExploreSearchResultsProps {
  query: string;
  onClear: () => void;
}

const ExploreSearchResults = ({
  query,
  onClear,
}: ExploreSearchResultsProps) => {
  const [tab, setTab] = useState<SearchTab>("pins");
  const {
    data: results = [],
    isPending,
    isError,
    error,
    refetch,
  } = useSearchPinsQuery(query);

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-[1440px] py-6 sm:py-10">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="rotate-180"
            aria-hidden="true"
          />
          Back to explore
        </Link>

        <section className="mb-8 mt-7 border-b border-border pb-6">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
            <Search size={14} strokeWidth={1.8} aria-hidden="true" />
            Search Results
          </div>

          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground sm:text-5xl">
                {query}
                <span className="text-subtle-foreground">.</span>
              </h1>

              <p className="mt-2.5 text-sm text-muted-foreground">
                {tab === "pins"
                  ? `Showing visual matches for "${query}"`
                  : `Showing people whose username starts with "${query}"`}
              </p>
            </div>

            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
              Clear search
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Search type"
            className="mt-6 flex items-center gap-2"
          >
            {(["pins", "people"] as const).map((item) => {
              const active = tab === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item)}
                  className={
                    active
                      ? "inline-flex h-9 items-center rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors"
                      : "inline-flex h-9 items-center rounded-[var(--radius-control)] border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                  }
                >
                  {item === "pins" ? "Pins" : "People"}
                </button>
              );
            })}
          </div>
        </section>

        {tab === "people" ? (
          <ExplorePeopleResults query={query} />
        ) : (
          <>
            <div className="mb-8 border-b border-border pb-6">
              <ExploreTags active={query} />
            </div>

            {isPending ? (
              <PinGridSkeleton />
            ) : isError ? (
              <div
                role="alert"
                className="flex flex-col items-center justify-center rounded-[var(--radius-control)] border border-foreground border-t-4 bg-background px-6 py-12 text-center"
              >
                <div className="mb-5">
                  <BrandLockup size="sm" />
                </div>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-foreground text-background">
                  <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                  Search Error
                </p>
                <p className="mt-2 max-w-md text-sm font-medium text-muted-foreground">
                  {getApiErrorMessage(
                    error,
                    "Search failed. Please try again.",
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-6 inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
                >
                  <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                  Try again
                </button>
              </div>
            ) : results.length > 0 ? (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                    Matches
                  </h2>

                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle-foreground">
                    {results.length} {results.length === 1 ? "pin" : "pins"}
                  </span>
                </div>

                <PinGrid pins={results} />
              </>
            ) : (
              <div className="flex min-h-88 flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-foreground/30 bg-surface px-5 py-12 text-center">
                <div className="mb-6">
                  <BrandLockup size="sm" />
                </div>

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-foreground">
                  <Search size={24} strokeWidth={1.8} aria-hidden="true" />
                </div>

                <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
                  Nothing on the wall yet.
                </h2>

                <p className="mt-2.5 max-w-sm text-sm leading-6 text-muted-foreground">
                  No pins matched "{query}". Try another word or pick a mood
                  below.
                </p>

                <Link
                  to="/explore"
                  className="mt-7 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
                >
                  Explore categories
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExploreSearchResults;
