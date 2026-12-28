import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Sparkles,
  TrendingUp,
  Search,
  X,
  Image as ImageIcon,
} from "lucide-react";

import { usePins } from "@/features/pins/hooks/usePins";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import { BrandLockup } from "@/shared/components/BrandLogo";

const CATEGORIES = [
  {
    name: "Cars",
    emoji: "🏎️",
    description: "Machines & motion",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=85",
  },
  {
    name: "Bikes",
    emoji: "🏍️",
    description: "Ride your passion",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=85",
  },
  {
    name: "Landscapes",
    emoji: "🏔️",
    description: "Beyond the horizon",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&q=85",
  },
  {
    name: "Night city",
    emoji: "🌃",
    description: "After dark",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800&q=85",
  },
  {
    name: "Anime",
    emoji: "⛩️",
    description: "Worlds of imagination",
    image:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=85",
  },
  {
    name: "Food",
    emoji: "🍜",
    description: "A feast for the eyes",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=85",
  },
  {
    name: "Room decor",
    emoji: "🛋️",
    description: "Spaces that inspire",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=85",
  },
  {
    name: "Street style",
    emoji: "👟",
    description: "Wear your identity",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=85",
  },
  {
    name: "Superheroes",
    emoji: "🦸",
    description: "Heroes & legends",
    image:
      "https://images.unsplash.com/photo-1635863138275-d9b33299680b?w=800&q=85",
  },
  {
    name: "Animals",
    emoji: "🐾",
    description: "Wild and wonderful",
    image:
      "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=800&q=85",
  },
  {
    name: "Art",
    emoji: "🎨",
    description: "Creativity unleashed",
    image:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=85",
  },
  {
    name: "Space",
    emoji: "🪐",
    description: "Explore the unknown",
    image:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&q=85",
  },
];

const TAGS = [
  "Y2K",
  "Cottagecore",
  "Dark academia",
  "Old money",
  "Clean girl",
  "Coquette",
  "Gorpcore",
  "Streetwear",
  "Cyberpunk",
  "Lo-fi",
  "Retro 80s",
  "Vaporwave",
  "Quiet luxury",
  "Soft life",
  "Gym motivation",
  "Gaming setup",
  "Desk setup",
  "Film photography",
  "Minimalist",
  "Maximalist",
  "Golden hour",
  "Moody",
  "Aesthetic wallpaper",
  "Tattoo ideas",
  "Vintage posters",
  "Travel diaries",
];

const searchUrl = (term: string) => `/explore?q=${encodeURIComponent(term)}`;

function Tags({ active }: { active: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {TAGS.map((tag) => {
        const selected = active.toLowerCase() === tag.toLowerCase();

        return (
          <Link
            key={tag}
            to={searchUrl(tag)}
            aria-current={selected ? "true" : undefined}
            className={`rounded-[var(--radius-control)] border px-3.5 py-2 text-xs font-semibold tracking-[0.02em] transition-colors duration-150 sm:text-[13px] ${
              selected
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:border-foreground hover:bg-surface"
            }`}
          >
            <span
              className={
                selected ? "text-background/60" : "text-subtle-foreground"
              }
            >
              #
            </span>{" "}
            {tag}
          </Link>
        );
      })}
    </div>
  );
}

const Explore = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim() ?? "";

  const { results, searchLoading, error, search } = usePins();

  useEffect(() => {
    if (q) {
      search(q);
    }
  }, [q, search]);

  // EXPLORE HOME
  if (!q) {
    return (
      <div className="bg-background text-foreground">
        <div className="mx-auto max-w-[1440px] space-y-14 py-6 sm:space-y-20 sm:py-10">
          {/* Monochrome Editorial Hero */}
          <section className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-foreground bg-foreground px-6 py-14 text-background sm:px-12 sm:py-20 lg:px-16">
            {/* Subtle architectural grid lines — zero color */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                backgroundSize: "56px 56px",
              }}
            />

            <div className="relative z-10 max-w-xl">
              <div className="mb-8 inline-flex items-center gap-2 border border-white/25 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85">
                <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
                Issue — Visual Discovery
              </div>

              <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Find what
                <br />
                stops the
                <br />
                <span className="text-white/50">scroll.</span>
              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/70 sm:text-base">
                No noise, no clutter. Just sharp frames, strong moods, and the
                ideas worth keeping.
              </p>

              <Link
                to={searchUrl("Trending")}
                className="group mt-9 inline-flex h-12 items-center gap-3 rounded-[var(--radius-control)] border border-white bg-white px-6 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors duration-150 hover:bg-transparent hover:text-white"
              >
                Start exploring
                <ArrowUpRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            {/* Existing editorial photos — kept in full color inside crisp monochrome frames */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-10 top-1/2 hidden h-[82%] w-[40%] -translate-y-1/2 lg:block"
            >
              <div className="absolute right-2 top-0 h-[50%] w-[46%] overflow-hidden rounded-[var(--radius-card)] border border-white/30 bg-neutral-900 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
                <img
                  src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600&q=80"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute bottom-0 left-4 h-[54%] w-[50%] overflow-hidden rounded-[var(--radius-card)] border border-white/30 bg-neutral-900 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
                <img
                  src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600&q=80"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute right-0 top-[44%] flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] border border-white bg-white font-display text-xl font-extrabold text-foreground shadow-lg">
                +
              </div>
            </div>
          </section>

          {/* Categories — full-color photography, strictly monochrome chrome & index numerals */}
          <section>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
                  <Compass size={14} strokeWidth={1.8} aria-hidden="true" />
                  Index
                </div>

                <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Pick a mood.
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Twelve rooms to start from.
                </p>
              </div>

              <span className="border border-border bg-surface px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                01 — 12
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {CATEGORIES.map((category, index) => (
                <Link
                  key={category.name}
                  to={searchUrl(category.name)}
                  className="group relative isolate flex min-h-52 flex-col justify-between overflow-hidden rounded-[var(--radius-card)] bg-foreground p-4 ring-1 ring-border transition-[box-shadow,ring-color] duration-200 hover:ring-foreground/40 hover:shadow-[0_14px_30px_rgba(10,10,10,0.14)] sm:min-h-64 sm:p-5"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/30"
                  />

                  <div className="flex items-start justify-between">
                    <span className="font-display text-xs font-bold tracking-[0.14em] text-white/85">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-white/40 bg-black/45 text-white backdrop-blur-xs transition-colors duration-150 group-hover:border-white group-hover:bg-white group-hover:text-foreground group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-foreground">
                      <ArrowUpRight
                        size={15}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-white/75">
                      {category.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Trending */}
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-10">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
                  <TrendingUp size={14} strokeWidth={1.8} aria-hidden="true" />
                  Aesthetics
                </div>

                <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
                  Trending right now.
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Tap any tag to pull the board.
                </p>
              </div>

              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
                {TAGS.length} tags
              </span>
            </div>

            <Tags active="" />
          </section>

          {/* Create CTA */}
          <section className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] border border-foreground bg-background px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-foreground text-background">
                <ImageIcon size={22} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <div>
                <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-foreground sm:text-xl">
                  Got something worth hanging?
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Add a frame to the collection.
                </p>
              </div>
            </div>

            <Link
              to="/create"
              className="inline-flex h-12 shrink-0 items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              Create a pin
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    );
  }

  // SEARCH RESULTS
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
                {q}
                <span className="text-subtle-foreground">.</span>
              </h1>

              <p className="mt-2.5 text-sm text-muted-foreground">
                Showing visual matches for "{q}"
              </p>
            </div>

            <button
              type="button"
              onClick={() => setParams({})}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
              Clear search
            </button>
          </div>
        </section>

        <div className="mb-8 border-b border-border pb-6">
          <Tags active={q} />
        </div>

        {searchLoading ? (
          <PinGridSkeleton />
        ) : error ? (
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
              {error}
            </p>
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
              No pins matched "{q}". Try another word or pick a mood below.
            </p>

            <Link
              to="/explore"
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              Explore categories
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
