import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CircleUserRound,
  Download,
  ExternalLink,
  Heart,
  RefreshCw,
  Share2,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import SaveToBoardDialog from "@/features/boards/ui/components/SaveToBoardDialog";
import { pinsApi } from "@/features/pins/api/pins.api";
import { usePinQuery } from "@/features/pins/queries/usePinQuery";
import { useSimilarPinsQuery } from "@/features/pins/queries/useSimilarPinsQuery";
import {
  useDeletePinMutation,
  useToggleLikeMutation,
} from "@/features/pins/queries/usePinMutations";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinComments from "@/features/pins/ui/components/PinComments";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import StateView from "@/features/pins/ui/components/StateView";
import ConfirmDialog from "@/shared/components/ConfirmDialog";
import ShareModal from "@/shared/components/ShareModal";

const actionClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background";

const primaryActionClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors duration-150 hover:bg-accent-hover";

const PinDetails = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const pinQuery = usePinQuery(pinId);
  const similarQuery = useSimilarPinsQuery(pinId);
  const deleteMutation = useDeletePinMutation();
  const toggleLikeMutation = useToggleLikeMutation(pinId ?? "");
  const lastViewedKeyRef = useRef("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pinId]);

  const loadedPinId = pinQuery.data?._id;
  useEffect(() => {
    if (!isAuthenticated || !user?._id || !loadedPinId) return;
    const viewKey = `${user._id}:${loadedPinId}`;
    if (lastViewedKeyRef.current === viewKey) return;
    lastViewedKeyRef.current = viewKey;
    void pinsApi.recordView(loadedPinId).catch(() => {
      // View tracking is best-effort and should not disrupt the user.
    });
  }, [isAuthenticated, user?._id, loadedPinId]);

  if (pinQuery.isPending) {
    return (
      <div
        aria-label="Loading pin details"
        aria-busy="true"
        className="mx-auto max-w-6xl py-6 sm:py-8"
      >
        <div className="skeleton-shimmer mb-6 h-10 w-24 rounded-[var(--radius-control)] border border-border" />
        <div className="grid gap-6 rounded-[var(--radius-card)] border border-border bg-background p-4 sm:p-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-8">
          <div className="skeleton-shimmer min-h-[380px] w-full rounded-[var(--radius-card)] sm:min-h-[520px]" />
          <div className="flex flex-col gap-6 py-2">
            <div className="space-y-3">
              <div className="skeleton-shimmer h-3 w-20 rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-8 w-3/4 rounded-[var(--radius-control)]" />
            </div>
            <div className="space-y-3 border-y border-border py-4">
              <div className="skeleton-shimmer h-4 w-full rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-4 w-5/6 rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-4 w-2/3 rounded-[var(--radius-control)]" />
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="skeleton-shimmer h-10 w-28 rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-10 w-28 rounded-[var(--radius-control)]" />
              <div className="skeleton-shimmer h-10 w-28 rounded-[var(--radius-control)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const current = pinQuery.data;

  if (pinQuery.isError || !current) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title={pinQuery.isError ? "Couldn't load pin" : "Pin not found"}
        description={
          pinQuery.isError
            ? getApiErrorMessage(
                pinQuery.error,
                "This frame isn't on the wall anymore or the link is broken.",
              )
            : "This frame isn't on the wall anymore or the link is broken."
        }
        action={
          <>
            {pinQuery.isError && (
              <button
                type="button"
                onClick={() => void pinQuery.refetch()}
                className={primaryActionClass}
              >
                <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                Try again
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={pinQuery.isError ? actionClass : primaryActionClass}
            >
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
              Go back
            </button>
          </>
        }
      />
    );
  }

  const isOwner = user?._id === current.userId;
  const author =
    current.author ??
    (isOwner && user
      ? {
          _id: user._id,
          name: user.name,
          username: user.username,
          avatar: user.avatar,
        }
      : null);
  const orientation =
    current.width === current.height
      ? "Square"
      : current.width > current.height
        ? "Landscape"
        : "Portrait";

  const details = [
    [
      "Uploaded",
      new Date(current.createdAt).toLocaleDateString(undefined, {
        dateStyle: "medium",
      }),
    ],
    ["Size", `${current.width} × ${current.height}`],
    ["Orientation", orientation],
    ...(isOwner ? [["Search status", current.embeddingStatus]] : []),
  ];

  const handleSaveClick = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to save pins to boards.", {
        action: {
          label: "Sign in",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }
    setSaveOpen(true);
  };

  const likeCount = current.likeCount ?? 0;
  const likedByMe = Boolean(current.likedByMe);

  const handleLikeClick = async () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to like pins.", {
        action: {
          label: "Sign in",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }
    try {
      await toggleLikeMutation.mutateAsync(!likedByMe);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't update like. Try again."));
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(current._id);
      setConfirmOpen(false);
      toast.success("Pin deleted");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete pin. Try again."));
    }
  };

  const similarPins = similarQuery.data ?? [];

  return (
    <div className="mx-auto max-w-6xl py-6 sm:py-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className={`${actionClass} mb-6`}
      >
        <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> Back
      </button>

      <article className="grid gap-6 rounded-[var(--radius-card)] border border-border bg-background p-4 sm:p-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-8">
        <div className="flex items-center justify-center rounded-[var(--radius-card)] bg-surface p-3 sm:p-5">
          <img
            src={current.imageUrl}
            alt={current.title || "Pin"}
            width={current.width}
            height={current.height}
            className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-[var(--radius-card)] object-contain shadow-[0_14px_34px_rgba(10,10,10,0.08)]"
          />
        </div>

        <div className="flex flex-col justify-between gap-8 py-1">
          <div className="flex flex-col gap-6">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
                Exhibition Plate
              </p>
              {current.title && (
                <h1 className="font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">
                  {current.title}
                </h1>
              )}
              {author && (
                <Link
                  to={`/u/${author.username}`}
                  className="mt-4 inline-flex items-center gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground"
                >
                  {author.avatar ? (
                    <img
                      src={author.avatar}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-border"
                    />
                  ) : (
                    <CircleUserRound
                      size={18}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-semibold">{author.name}</span>
                  <span className="text-muted-foreground">
                    @{author.username}
                  </span>
                </Link>
              )}
            </div>

            <dl className="divide-y divide-border border-y border-border text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-subtle-foreground">
                    {label}
                  </dt>
                  <dd className="font-medium capitalize tabular-nums text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleSaveClick}
              className={primaryActionClass}
            >
              <Bookmark size={14} strokeWidth={2} aria-hidden="true" /> Save
            </button>
            <button
              type="button"
              onClick={() => void handleLikeClick()}
              aria-pressed={likedByMe}
              aria-label={likedByMe ? "Unlike pin" : "Like pin"}
              className={likedByMe ? primaryActionClass : actionClass}
            >
              <Heart
                size={14}
                strokeWidth={2}
                fill={likedByMe ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="tabular-nums">{likeCount}</span>
            </button>
            <a
              href={current.imageUrl.replace(
                "/upload/",
                "/upload/fl_attachment/",
              )}
              className={actionClass}
            >
              <Download size={14} strokeWidth={2} aria-hidden="true" /> Download
            </a>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className={actionClass}
            >
              <Share2 size={14} strokeWidth={2} aria-hidden="true" /> Share
            </button>
            <a
              href={current.imageUrl}
              target="_blank"
              rel="noreferrer"
              className={actionClass}
            >
              <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />{" "}
              Full image
            </a>
            {isOwner && (
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => setConfirmOpen(true)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-foreground bg-surface px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:border-solid hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" /> Delete
              </button>
            )}
          </div>
        </div>
      </article>

      <PinComments pinId={current._id} pinOwnerId={current.userId} />

      <section className="mt-14 border-t border-border pt-10">
        <div className="mb-4 flex flex-col items-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
            Related Frames
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            More like this
          </h2>
        </div>

        {similarQuery.isPending ? (
          <PinGridSkeleton count={8} />
        ) : similarQuery.isError ? (
          <div
            role="alert"
            className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-[var(--radius-control)] border border-foreground border-t-4 bg-background px-6 py-8 text-center"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {getApiErrorMessage(
                similarQuery.error,
                "Couldn't load similar pins.",
              )}
            </p>
            <button
              type="button"
              onClick={() => void similarQuery.refetch()}
              className={actionClass}
            >
              <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : similarPins.length > 0 ? (
          <PinGrid pins={similarPins} />
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No similar frames yet.
          </p>
        )}
      </section>

      <SaveToBoardDialog
        open={saveOpen}
        pinId={current._id}
        onClose={() => setSaveOpen(false)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this pin?"
        description="This will permanently remove the frame and cannot be undone."
        confirmLabel="Delete pin"
        isPending={deleteMutation.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmOpen(false)}
      />

      <ShareModal
        open={shareOpen}
        url={`${window.location.origin}/pin/${encodeURIComponent(current._id)}`}
        title={current.title || "PinVerse Pin"}
        text={current.title || "Check out this pin on PinVerse"}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
};

export default PinDetails;
