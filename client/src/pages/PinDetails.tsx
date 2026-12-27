import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useDeletePin } from '@/features/pins/hooks/usePinMutations';
import { usePin } from '@/features/pins/hooks/usePin';
import { getErrorMessage } from '@/lib/api-error';

const PinDetails = () => {
  const { pinId = '' } = useParams();
  const navigate = useNavigate();
  const pinQuery = usePin(pinId);
  const { data: user } = useCurrentUser();
  const deletePin = useDeletePin();
  const [confirming, setConfirming] = useState(false);

  if (pinQuery.isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Loading pin...</p>
      </div>
    );
  }

  if (pinQuery.isError || !pinQuery.data) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-red-500">{getErrorMessage(pinQuery.error, 'Pin not found.')}</p>
        <Link to="/" className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800">
          Back home
        </Link>
      </div>
    );
  }

  const pin = pinQuery.data;
  const isOwner = user?._id === String(pin.userId);

  const onDelete = async () => {
    try {
      await deletePin.mutateAsync(pin._id);
      navigate('/', { replace: true });
    } catch {
      // The message under the buttons reads deletePin.error.
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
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
        className="w-full rounded-2xl object-cover"
      />

      {pin.title && <h1 className="mt-6 text-2xl font-bold">{pin.title}</h1>}

      {isOwner && (
        <div className="mt-6 flex items-center gap-3">
          {confirming ? (
            <>
              <button
                type="button"
                onClick={() => void onDelete()}
                disabled={deletePin.isPending}
                className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deletePin.isPending ? 'Deleting...' : 'Confirm delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deletePin.isPending}
                className="rounded-lg border border-gray-300 px-5 py-2"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
            >
              Delete
            </button>
          )}
        </div>
      )}

      {deletePin.isError && (
        <p className="mt-4 text-red-500">
          {getErrorMessage(deletePin.error, 'Could not delete this pin.')}
        </p>
      )}
    </div>
  );
};

export default PinDetails;
