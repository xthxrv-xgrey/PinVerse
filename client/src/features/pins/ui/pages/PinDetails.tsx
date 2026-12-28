import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  Link2,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePins } from "@/features/pins/hooks/usePins";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import StateView from "@/features/pins/ui/components/StateView";

const actionClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background";

const primaryActionClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors duration-150 hover:bg-accent-hover";

const PinDetails = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { current, similar, pinLoading, error, loadPin, removePin } = usePins();
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (pinId) loadPin(pinId);
    window.scrollTo(0, 0);
  }, [pinId, loadPin]);

  if (pinLoading || (!current && !error)) {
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
  if (!current || current._id !== pinId) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title={error ? "Couldn't load pin" : "Pin not found"}
        description={
          error ?? "This frame isn't on the wall anymore or the link is broken."
        }
        action={
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={primaryActionClass}
          >
            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
            Go back
          </button>
        }
      />
    );
  }

  const isOwner = user?._id === current.userId;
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

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedId(current._id);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy link");
    }
  };

  const onDelete = async () => {
    if (!confirm("Delete this pin?")) return;
    try {
      await removePin(current._id);
      toast.success("Pin deleted");
      navigate("/", { replace: true });
    } catch {
      toast.error("Couldn't delete pin. Try again.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl py-6 sm:py-8">
      <button onClick={() => navigate(-1)} className={`${actionClass} mb-6`}>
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
            <a
              href={current.imageUrl.replace(
                "/upload/",
                "/upload/fl_attachment/",
              )}
              className={primaryActionClass}
            >
              <Download size={14} strokeWidth={2} aria-hidden="true" /> Download
            </a>
            <button onClick={copyLink} className={actionClass}>
              <Link2 size={14} strokeWidth={2} aria-hidden="true" />{" "}
              {copiedId === current._id ? "Copied" : "Copy link"}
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
                onClick={onDelete}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-foreground bg-surface px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:border-solid hover:bg-foreground hover:text-background"
              >
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" /> Delete
              </button>
            )}
          </div>
        </div>
      </article>

      {similar.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <div className="mb-4 flex flex-col items-center text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
              Related Frames
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
              More like this
            </h2>
          </div>
          <PinGrid pins={similar} />
        </section>
      )}
    </div>
  );
};

export default PinDetails;
