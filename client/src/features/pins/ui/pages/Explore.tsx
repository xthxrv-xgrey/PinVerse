import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import {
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
            className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
              selected
                ? "border-accent bg-accent text-white shadow-md shadow-red-200"
                : "border-border bg-white hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft hover:text-accent"
            }`}
          >
            <span className={selected ? "text-white" : "text-accent"}>#</span>{" "}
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
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-8 sm:py-12">
          {/* Hero */}
          <section className="relative isolate overflow-hidden rounded-[30px] bg-[#171719] px-6 py-14 text-white sm:px-12 sm:py-20 lg:px-16">
            <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-red-600/30 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-80 w-80 rounded-full bg-orange-500/10 blur-[100px]" />

            <div className="relative z-10 max-w-xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-white/80">
                <Sparkles size={15} className="text-red-400" />
                YOUR DAILY DOSE OF INSPIRATION
              </div>

              <h1 className="text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                Discover
                <br />
                something
                <br />
                <span className="text-red-500">extraordinary.</span>
              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/60 sm:text-base">
                A universe of ideas, aesthetics and creativity. Find the things
                you love and save the things that inspire you.
              </p>

              <Link
                to={searchUrl("Trending")}
                className="group mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-zinc-900 transition-all hover:-translate-y-1 hover:bg-red-500 hover:text-white"
              >
                Start exploring
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </div>

            {/* Decorative photos */}
            <div className="pointer-events-none absolute right-8 top-1/2 hidden h-[85%] w-[42%] -translate-y-1/2 lg:block">
              <div className="absolute right-4 top-0 h-[48%] w-[43%] rotate-6 overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600&q=80"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute bottom-0 left-5 h-[55%] w-[48%] -rotate-6 overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600&q=80"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute right-0 top-[45%] flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-3xl shadow-2xl">
                ✦
              </div>
            </div>
          </section>

          {/* Categories */}
          <section>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-accent">
                  <Compass size={15} />
                  EXPLORE YOUR INTERESTS
                </div>

                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                  Find your thing.
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  A little inspiration for every kind of you.
                </p>
              </div>

              <span className="rounded-full bg-surface px-4 py-2 text-xs font-bold text-muted-foreground">
                12 CATEGORIES
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {CATEGORIES.map((category, index) => (
                <Link
                  key={category.name}
                  to={searchUrl(category.name)}
                  className={`group relative isolate flex min-h-52.5 flex-col justify-between overflow-hidden rounded-[22px] bg-zinc-800 p-4 sm:min-h-62.5 sm:p-5 ${
                    index === 0 || index === 5 ? "lg:min-h-62.5" : ""
                  }`}
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/10 to-black/20" />

                  <div className="flex items-start justify-between">
                    <span className="text-3xl transition-transform duration-300 group-hover:scale-125">
                      {category.emoji}
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white opacity-0 backdrop-blur transition-all group-hover:opacity-100">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-white sm:text-xl">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-white/70">
                      {category.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Trending */}
          <section className="relative overflow-hidden rounded-[28px] border border-border bg-[#fafafa] p-6 sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-red-100/60 blur-3xl" />

            <div className="relative">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-accent">
                <TrendingUp size={15} />
                WHAT'S THE VIBE?
              </div>

              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                    Trending aesthetics.
                  </h2>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Discover moods and styles worth exploring.
                  </p>
                </div>

                <Sparkles size={28} className="shrink-0 text-accent" />
              </div>

              <Tags active="" />
            </div>
          </section>

          {/* Create CTA */}
          <section className="flex flex-col items-center justify-between gap-6 rounded-[28px] bg-accent-soft px-6 py-8 sm:flex-row sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-accent shadow-sm">
                <ImageIcon size={25} />
              </div>

              <div>
                <h3 className="text-lg font-black">Got something inspiring?</h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Share your creativity with the community.
                </p>
              </div>
            </div>

            <Link
              to="/create"
              className="flex shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-accent-hover"
            >
              Create a pin
              <ArrowRight size={17} />
            </Link>
          </section>
        </div>
      </main>
    );
  }

  // SEARCH RESULTS
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-accent"
        >
          <ArrowRight size={16} className="rotate-180" />
          Back to explore
        </Link>

        <section className="mb-9 mt-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-widest text-accent">
            <Search size={15} />
            SEARCH DISCOVERY
          </div>

          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                {q}
                <span className="text-accent">.</span>
              </h1>

              <p className="mt-3 text-sm text-muted-foreground">
                Discover inspiration around "{q}"
              </p>
            </div>

            <button
              type="button"
              onClick={() => setParams({})}
              className="flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-bold transition hover:border-accent hover:text-accent"
            >
              <X size={14} />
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
          <div className="rounded-2xl bg-red-50 p-8 text-center text-sm font-medium text-red-600">
            {error}
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Inspired by your search</h2>

              <span className="text-xs text-muted-foreground">
                {results.length} {results.length === 1 ? "pin" : "pins"}
              </span>
            </div>

            <PinGrid pins={results} />
          </>
        ) : (
          <div className="flex min-h-87.5 flex-col items-center justify-center rounded-[28px] border border-dashed border-border bg-[#fafafa] px-5 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent-soft text-accent">
              <Search size={30} />
            </div>

            <h2 className="text-xl font-black">Nothing here just yet.</h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              We couldn't find any pins matching "{q}". Try another search or
              explore a different vibe.
            </p>

            <Link
              to="/explore"
              className="mt-6 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition hover:bg-accent-hover"
            >
              Explore categories
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};

export default Explore;
