import { useMemo } from "react";

import { useColumnCount } from "@/features/pins/hooks/useColumnCount";

const SKELETON_RATIOS = [
  1.35, 0.85, 1.2, 1.5, 1, 1.25, 0.9, 1.4, 1.15, 0.8, 1.3, 1.1, 1.45, 0.95, 1.2,
  1.35, 1, 1.25,
];

interface PinGridSkeletonProps {
  count?: number;
}

const PinGridSkeleton = ({ count = 16 }: PinGridSkeletonProps) => {
  const columnCount = useColumnCount();

  const columns = useMemo(() => {
    const cols: { key: number; ratio: number }[][] = Array.from(
      { length: columnCount },
      () => [],
    );
    const heights = new Array<number>(columnCount).fill(0);

    for (let i = 0; i < count; i += 1) {
      let shortest = 0;
      for (let c = 1; c < columnCount; c += 1) {
        if (heights[c] < heights[shortest]) {
          shortest = c;
        }
      }

      const ratio = SKELETON_RATIOS[i % SKELETON_RATIOS.length];
      cols[shortest].push({ key: i, ratio });
      heights[shortest] += ratio;
    }

    return cols;
  }, [columnCount, count]);

  return (
    <div
      aria-label="Loading pins"
      aria-busy="true"
      className="mx-auto grid max-w-[1920px] items-start gap-3.5 py-4 sm:gap-4 sm:py-5 lg:gap-5"
      style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
    >
      {columns.map((column, colIndex) => (
        <div key={colIndex} className="flex flex-col gap-3.5 sm:gap-4 lg:gap-5">
          {column.map(({ key, ratio }) => (
            <div
              key={key}
              className="skeleton-shimmer w-full rounded-[var(--radius-card)] ring-1 ring-border"
              style={{ aspectRatio: `1 / ${ratio}` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default PinGridSkeleton;
