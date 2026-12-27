import { useState } from 'react';
import { Link } from 'react-router';
import { ImageOff } from 'lucide-react';

import type { Pin } from '@/features/pins/api/pins.types';

interface PinCardProps {
  pin: Pin;
}

const PinCard = ({ pin }: PinCardProps) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const hasDimensions = pin.width > 0 && pin.height > 0;
  const aspectRatio = hasDimensions ? `${pin.width} / ${pin.height}` : '4 / 5';

  const handleImageRef = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0 && !loaded) {
      setLoaded(true);
    }
  };

  return (
    <Link
      to={`/pin/${pin._id}`}
      aria-label={pin.title ? pin.title : 'View pin'}
      className="group relative block overflow-hidden rounded-2xl bg-surface ring-1 ring-black/[0.06] transition-shadow duration-200 hover:shadow-[0_14px_30px_rgba(20,20,22,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      style={{ aspectRatio }}
    >
      {/* Shimmer placeholder while image loads */}
      {!loaded && !errored && (
        <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />
      )}

      {errored ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary px-4 text-center text-muted-foreground">
          <ImageOff size={20} strokeWidth={1.7} />
          <span className="text-xs font-medium">Image unavailable</span>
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
          className={`h-full w-full object-cover transition-all duration-300 ease-out group-hover:scale-[1.035] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Soft title overlay — rendered only when the pin has a title */}
      {pin.title && !errored && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 via-black/32 to-transparent px-3.5 pb-3 pt-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white drop-shadow-xs">
            {pin.title}
          </p>
        </div>
      )}
    </Link>
  );
};

export default PinCard;
