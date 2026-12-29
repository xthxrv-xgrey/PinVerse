import { Link } from "react-router";
import { EXPLORE_TAGS, exploreSearchUrl } from "./exploreData";

interface ExploreTagsProps {
  active: string;
}

const ExploreTags = ({ active }: ExploreTagsProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {EXPLORE_TAGS.map((tag) => {
        const selected = active.toLowerCase() === tag.toLowerCase();

        return (
          <Link
            key={tag}
            to={exploreSearchUrl(tag)}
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
};

export default ExploreTags;
