import { Link } from "react-router";
import { ArrowUpRight, Compass } from "lucide-react";
import { EXPLORE_CATEGORIES, exploreSearchUrl } from "./exploreData";

const ExploreCategories = () => {
  return (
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
        {EXPLORE_CATEGORIES.map((category, index) => (
          <Link
            key={category.name}
            to={exploreSearchUrl(category.name)}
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
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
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
  );
};

export default ExploreCategories;
