import { useMemo, type ReactNode } from "react";

import type { Pin } from "@/features/pins/api/pins.api";
import { useColumnCount } from "@/features/pins/hooks/useColumnCount";

import PinCard from "./PinCard";

interface PinGridProps {
  pins: Pin[];
  renderPinAction?: (pin: Pin) => ReactNode;
}

function getPinRatio(pin: Pin): number {
  if (pin.width > 0 && pin.height > 0) {
    return pin.height / pin.width;
  }
  return 1.25;
}

const PinGrid = ({ pins, renderPinAction }: PinGridProps) => {
  const columnCount = useColumnCount();

  // Incremental shortest-column placement keeps earlier pins in the exact
  // same columns when more pages append, while recomputing cleanly on resize.
  const columns = useMemo(() => {
    const cols: Pin[][] = Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);

    for (const pin of pins) {
      let shortest = 0;
      for (let c = 1; c < columnCount; c += 1) {
        if (heights[c] < heights[shortest]) {
          shortest = c;
        }
      }

      cols[shortest].push(pin);
      heights[shortest] += getPinRatio(pin);
    }

    return cols;
  }, [pins, columnCount]);

  return (
    <div
      className="mx-auto grid max-w-[1920px] items-start gap-3.5 py-4 sm:gap-4 sm:py-5 lg:gap-5"
      style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
    >
      {columns.map((column, colIndex) => (
        <div key={colIndex} className="flex flex-col gap-3.5 sm:gap-4 lg:gap-5">
          {column.map((pin) =>
            renderPinAction ? (
              <div key={pin._id} className="group/tile relative">
                <PinCard pin={pin} />
                {renderPinAction(pin)}
              </div>
            ) : (
              <PinCard key={pin._id} pin={pin} />
            ),
          )}
        </div>
      ))}
    </div>
  );
};

export default PinGrid;
