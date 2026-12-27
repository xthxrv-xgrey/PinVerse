import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock3,
  ImageOff,
  Maximize2,
  Trash2,
} from 'lucide-react';

import StateView from '@/components/StateView';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import type { PinEmbeddingStatus } from '@/features/pins/api/pins.types';
import { usePin } from '@/features/pins/hooks/usePin';
import { useDeletePin } from '@/features/pins/hooks/usePinMutations';
import { getErrorMessage } from '@/lib/api-error';

const EMBEDDING_META: Record<
  PinEmbeddingStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  ready: {
    label: 'Indexed for AI search',
    className: 'border-emerald-600/20 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Indexing for AI search…',
    className: 'border-amber-600/20 bg-amber-50 text-amber-800',
    icon: Clock3,
  },
  failed: {
    label: 'Search indexing failed',
    className: 'border-destructive/25 bg-accent-soft text-destructive',
    icon: AlertCircle,
  },
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

const PinDetailsSkeleton = () => (
  <div className="mx-auto max-w-5xl px-1 py-4 sm:py-8">
    <div className="skeleton-shimmer mb-5 h-9 w-24 rounded-full" />
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <div className="skeleton-shimmer aspect-[4/5] w-full" />
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <div className="skeleton-shimmer h-8 w-3/4 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-1/2 rounded-md" />
        <div className="skeleton-shimmer h-4 w-1/3 rounded-md" />
      </div>
    </div>
  </div>
);

const PinDetails = () => {
  const { pinId = '' } = useParams();
  const navigate = useNavigate();
  const pinQuery = usePin(pinId);
  const { data: user } = useCurrentUser();
  const deletePin = useDeletePin();
  const [confirming, setConfirming] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  if (pinQuery.isPending) {
    return <PinDetailsSkeleton />;
  }

  if (pinQuery.isError || !pinQuery.data) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Pin not found"
        description={getErrorMessage(
          pinQuery.error,
          'This pin may have been deleted or the link is no longer valid.'
        )}
        action={
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-surface transition-opacity duration-150 hover:opacity-90"
          >
            <ArrowLeft size={15} />
            Back home
          </Link>
        }
      />
    );
  }

  const pin = pinQuery.data;
  const isOwner = user?._id === String(pin.userId);
  const hasDimensions = pin.width > 0 && pin.height > 0;
  const createdLabel = formatDate(pin.createdAt);
  const embeddingMeta = EMBEDDING_META[pin.embeddingStatus];
  const EmbeddingIcon = embeddingMeta.icon;

  const handleImageRef = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0 && !loaded) {
      setLoaded(true);
    }
  };

  const onDelete = async () => {
    try {
      await deletePin.mutateAsync(pin._id);
      navigate('/', { replace: true });
    } catch {
      // The message under the buttons reads deletePin.error.
    }
  };

  return (
    <div className="relative isolate mx-auto max-w-5xl px-1 py-4 sm:py-8">
      {/* Soft blurred copy of the pin image (kept light on phones) */}
      {!errored && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <img
            src={pin.imageUrl}
            alt=""
            className="h-full w-full scale-110 object-cover opacity-15 blur-xl md:opacity-25 md:blur-3xl"
          />
          <div className="absolute inset-0 bg-background/72 md:bg-background/60" />
        </div>
      )}

      {/* Back navigation */}
      <button
        type="button"
        onClick={handleBack}
        className="mb-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-2 text-sm font-medium text-foreground shadow-xs backdrop-blur-sm transition-colors duration-150 hover:bg-hover"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Main Stage Card */}
      <article className="overflow-hidden rounded-3xl border border-border/80 bg-surface/95 shadow-[0_20px_50px_rgba(20,20,22,0.08)] backdrop-blur-sm md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:backdrop-blur-md">
        {/* Image Frame */}
        <div className="relative flex items-center justify-center bg-secondary/70 p-2 sm:p-4">
          <div
            className="relative w-full overflow-hidden rounded-2xl bg-secondary"
            style={hasDimensions ? { aspectRatio: `${pin.width} / ${pin.height}` } : undefined}
          >
            {!loaded && !errored && (
              <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />
            )}

            {errored ? (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageOff size={28} strokeWidth={1.6} />
                <span className="text-sm font-medium">Image unavailable</span>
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
                className={`h-full w-full rounded-2xl object-contain transition-opacity duration-300 ${
                  loaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </div>

        {/* Details Panel */}
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
          <div className="space-y-5">
            {pin.title ? (
              <h1
                className="break-words text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {pin.title}
              </h1>
            ) : (
              <p className="text-sm font-medium text-muted-foreground">Untitled pin</p>
            )}

            {/* Quiet Metadata */}
            <dl className="flex flex-col gap-2.5 border-y border-border/80 py-4 text-sm text-muted-foreground">
              {hasDimensions && (
                <div className="flex items-center gap-2.5">
                  <Maximize2 size={15} className="shrink-0" />
                  <dt className="sr-only">Dimensions</dt>
                  <dd>
                    {pin.width} × {pin.height} px
                  </dd>
                </div>
              )}

              {createdLabel && (
                <div className="flex items-center gap-2.5">
                  <Calendar size={15} className="shrink-0" />
                  <dt className="sr-only">Created</dt>
                  <dd>Added {createdLabel}</dd>
                </div>
              )}
            </dl>

            {/* Owner-only embedding status */}
            {isOwner && (
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Search status
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${embeddingMeta.className}`}
                >
                  <EmbeddingIcon size={13} />
                  {embeddingMeta.label}
                </span>
              </div>
            )}
          </div>

          {/* Owner Actions */}
          {isOwner && (
            <div className="space-y-3 border-t border-border/80 pt-5">
              {confirming ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void onDelete()}
                    disabled={deletePin.isPending}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-destructive px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletePin.isPending && (
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                    )}
                    {deletePin.isPending ? 'Deleting…' : 'Confirm delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={deletePin.isPending}
                    className="cursor-pointer rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-destructive/25 bg-accent-soft px-5 py-2.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive hover:text-accent-foreground"
                >
                  <Trash2 size={15} />
                  Delete pin
                </button>
              )}

              {deletePin.isError && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {getErrorMessage(deletePin.error, 'Could not delete this pin.')}
                </p>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
};

export default PinDetails;
