import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  Camera,
  CircleUserRound,
  ImagePlus,
  Upload,
} from "lucide-react";
import { ALLOWED_IMAGE_TYPES } from "@/features/pins/utils/imageFile";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

interface ImageSearchPanelProps {
  isAuthenticated: boolean;
  authLoading: boolean;
  errorMessage: string | null;
  onSelectFile: (file: File) => void;
  onGuestAttempt: () => void;
}

const ImageSearchPanel = ({
  isAuthenticated,
  authLoading,
  errorMessage,
  onSelectFile,
  onGuestAttempt,
}: ImageSearchPanelProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => {
    if (!isAuthenticated) {
      onGuestAttempt();
      return;
    }
    inputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    onSelectFile(picked);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);

    if (!isAuthenticated) {
      onGuestAttempt();
      return;
    }

    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      onSelectFile(dropped);
    }
  };

  return (
    <section
      aria-label="Search by image"
      className="rounded-[var(--radius-card)] border border-border bg-background p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
            <Camera size={14} strokeWidth={1.8} aria-hidden="true" />
            Visual Search
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
            Search by image.
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Pick, drop, or paste a photo (Ctrl+V) to find similar frames.
          </p>
        </div>

        <span className="border border-border bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          JPG · PNG · WebP · 10 MB
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose image for visual search"
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-between gap-5 rounded-[var(--radius-card)] border border-dashed px-5 py-7 transition-colors duration-150 sm:flex-row sm:px-7 ${
          dragging
            ? "border-2 border-foreground bg-secondary"
            : "border-foreground/30 bg-surface"
        }`}
      >
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background text-foreground">
            <Upload size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-[-0.02em] text-foreground">
              {dragging
                ? "Drop it here to search."
                : isAuthenticated
                  ? "Drop an image or press Ctrl+V."
                  : "Sign in to search by image."}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isAuthenticated
                ? "We'll match its mood, colors, and composition."
                : "Visual search is available for logged-in accounts."}
            </p>
          </div>
        </div>

        {!authLoading && !isAuthenticated ? (
          <a
            href={`${apiBaseUrl}/api/v1/auth/google`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            <CircleUserRound size={15} strokeWidth={1.8} aria-hidden="true" />
            Sign in
          </a>
        ) : (
          <button
            type="button"
            disabled={authLoading}
            onClick={openPicker}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={15} strokeWidth={2} aria-hidden="true" />
            Choose image
          </button>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-xs font-medium text-foreground"
        >
          <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </section>
  );
};

export default ImageSearchPanel;
