import { Link } from "react-router";
import { EXPLORE_TAGS, exploreSearchUrl } from "./exploreData";

const ExploreTags = () => {
  return (
    <div className="-mx-6 flex max-w-[calc(100%+3rem)] flex-nowrap gap-2 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-10 sm:max-w-[calc(100%+5rem)] sm:px-10 md:mx-0 md:max-w-none md:flex-wrap md:overflow-visible md:px-0">
      {EXPLORE_TAGS.map((tag) => (
        <Link
          key={tag}
          to={exploreSearchUrl(tag)}
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-[var(--radius-control)] border border-border bg-background px-3.5 py-2 text-xs font-semibold tracking-[0.02em] text-foreground transition-colors duration-150 hover:border-foreground hover:bg-surface sm:text-[13px] md:inline md:min-h-0"
        >
          <span className="text-subtle-foreground">#</span> {tag}
        </Link>
      ))}
    </div>
  );
};

export default ExploreTags;
