import { useSearchParams } from 'react-router';

import PinGrid from '@/components/PinGrid';
import { useSearchPins } from '@/features/pins/hooks/useSearchPins';
import { getErrorMessage } from '@/lib/api-error';

const Explore = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q')?.trim() ?? '';
  const search = useSearchPins(q);

  if (q.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Search for pins.</p>
      </div>
    );
  }

  if (q.length > 200) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-red-500">Search must be 200 characters or less.</p>
      </div>
    );
  }

  if (search.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Searching...</p>
      </div>
    );
  }

  if (search.isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-red-500">{getErrorMessage(search.error, 'Search failed.')}</p>
        <button
          type="button"
          onClick={() => void search.refetch()}
          className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
        >
          Try again
        </button>
      </div>
    );
  }

  const pins = search.data?.pins ?? [];

  if (pins.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">No pins match “{q}”.</p>
      </div>
    );
  }

  return <PinGrid pins={pins} />;
};

export default Explore;
