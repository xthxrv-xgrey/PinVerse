import { Link } from "react-router";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { exploreSearchUrl } from "./exploreData";

const ExploreHero = () => {
  return (
    <section className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-foreground bg-foreground px-6 py-14 text-background sm:px-12 sm:py-20 lg:px-16">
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
          No noise, no clutter. Just sharp frames, strong moods, and the ideas
          worth keeping.
        </p>

        <Link
          to={exploreSearchUrl("Trending")}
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
  );
};

export default ExploreHero;
