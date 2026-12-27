import { Link } from 'react-router';

import type { Pin } from '@/features/pins/api/pins.types';

interface PinGridProps {
  pins: Pin[];
}

const PinGrid = ({ pins }: PinGridProps) => {
  return (
    <div className="columns-2 gap-4 p-4 sm:columns-3 md:columns-4 lg:columns-5">
      {pins.map((pin) => (
        <Link
          key={pin._id}
          to={`/pin/${pin._id}`}
          className="mb-4 block break-inside-avoid overflow-hidden rounded-xl"
        >
          <img
            src={pin.imageUrl}
            alt={pin.title}
            width={pin.width || undefined}
            height={pin.height || undefined}
            style={
              pin.width > 0 && pin.height > 0
                ? { aspectRatio: `${pin.width} / ${pin.height}` }
                : undefined
            }
            className="h-auto w-full rounded-xl object-cover transition-opacity hover:opacity-90"
            loading="lazy"
          />
        </Link>
      ))}
    </div>
  );
};

export default PinGrid;
