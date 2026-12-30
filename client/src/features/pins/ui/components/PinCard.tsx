import { useState } from "react";
import { Link } from "react-router";
import { ImageOff } from "lucide-react";

import type { Pin } from "@/features/pins/api/pins.api";

interface PinCardProps {
  pin: Pin;
}

const PinCard = ({ pin }: PinCardProps) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const hasDimensions = pin.width > 0 && pin.height > 0;
  const aspectRatio = hasDimensions ? `${pin.width} / ${pin.height}` : "4 / 5";

  const handleImageRef = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0 && !loaded) {
      setLoaded(true);
    }
  };

  return (
    <Link
      to={`/pin/${pin._id}`}
      aria-label={pin.title ? pin.title : "View pin"}
      className="group relative block overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-border transition-[box-shadow,ring-color] duration-200 hover:ring-foreground/30 hover:shadow-[0_14px_30px_rgba(10,10,10,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      style={{ aspectRatio }}
    >
      {/* Monochrome shimmer placeholder while image loads */}
      {!loaded && !errored && (
        <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />
      )}

      {errored ? (
        <div
          role="img"
          aria-label="Image unavailable"
          className="flex h-full w-full flex-col items-center justify-center gap-2 border border-dashed border-foreground/25 bg-surface px-4 text-center text-foreground"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-foreground/20 bg-background">
            <ImageOff size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          ref={handleImageRef}
          src={pin.imageUrl}
          alt={pin.title}
          width={hasDimensions ? pin.width : undefined}
          height={hasDimensions ? pin.height : undefined}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-[transform,opacity] duration-300 ease-out group-hover:scale-[1.03] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Editorial caption scrim — visible on hover, keyboard focus, and touch devices */}
      {pin.title && !errored && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-2.5 pb-2 pt-6 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:from-black/80 md:via-black/35 md:px-3.5 md:pb-3 md:pt-10 [@media(hover:none)]:opacity-100">
          <p className="truncate text-xs font-medium leading-snug text-white md:whitespace-normal md:line-clamp-2 md:text-[13px]">
            {pin.title}
          </p>
        </div>
      )}
    </Link>
  );
};

export default PinCard;
