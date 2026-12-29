import { useRef, type ChangeEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  ImagePlus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import type { Pin } from "@/features/pins/api/pins.api";
import {
  ALLOWED_IMAGE_TYPES,
  formatFileSize,
} from "@/features/pins/utils/imageFile";
import PinGrid from "@/features/pins/ui/components/PinGrid";
import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";
import { BrandLockup } from "@/shared/components/BrandLogo";

interface ImageSearchResultsProps {
  file: File;
  previewUrl: string;
  pins: Pin[];
  isPending: boolean;
  isError: boolean;
  error: unknown;
  validationError: string | null;
  onReplaceFile: (file: File) => void;
  onRetry: () => void;
  onClear: () => void;
}

const ImageSearchResults = ({
  file,
  previewUrl,
  pins,
  isPending,
  isError,
  error,
  validationError,
  onReplaceFile,
  onRetry,
  onClear,
}: ImageSearchResultsProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (picked) {
      onReplaceFile(picked);
    }
  };

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-[1440px] py-6 sm:py-10">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="rotate-180"
            aria-hidden="true"
          />
          Back to explore
        </button>

        <section className="mb-8 mt-7 border-b border-border pb-6">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
            <Camera size={14} strokeWidth={1.8} aria-hidden="true" />
            Visual Search Results
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-card)] border border-foreground bg-surface sm:h-24 sm:w-24">
                <img
                  src={previewUrl}
                  alt={`Search image preview: ${file.name}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0">
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
                  Matching frames.
                </h1>
                <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
                  {file.name} · {formatFileSize(file.size)}
                </p>
                <p className="mt-1 text-xs text-subtle-foreground">
                  Paste or choose another image to search again.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={handleFileChange}
                className="sr-only"
                tabIndex={-1}
                aria-label="Choose a different image"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus size={14} strokeWidth={2} aria-hidden="true" />
                Change image
              </button>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <X size={14} strokeWidth={2} aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-xs font-medium text-foreground"
            >
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}
        </section>

        <div aria-busy={isPending}>
          {isPending ? (
            <PinGridSkeleton count={12} />
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-[var(--radius-control)] border border-foreground border-t-4 bg-background px-6 py-12 text-center"
            >
              <div className="mb-5">
                <BrandLockup size="sm" />
              </div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-foreground text-background">
                <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                Visual Search Error
              </p>
              <p className="mt-2 max-w-md text-sm font-medium text-muted-foreground">
                {getApiErrorMessage(
                  error,
                  "Couldn't search by image. Please try again.",
                )}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
                >
                  <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                  Try again
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-background px-5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface"
                >
                  Clear
                </button>
              </div>
            </div>
          ) : pins.length > 0 ? (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                  Visual matches
                </h2>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle-foreground">
                  {pins.length} {pins.length === 1 ? "pin" : "pins"}
                </span>
              </div>
              <PinGrid pins={pins} />
            </>
          ) : (
            <div className="flex min-h-88 flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-foreground/30 bg-surface px-5 py-12 text-center">
              <div className="mb-6">
                <BrandLockup size="sm" />
              </div>
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-foreground">
                <Search size={24} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
                No similar frames found.
              </h2>
              <p className="mt-2.5 max-w-sm text-sm leading-6 text-muted-foreground">
                Try another photo or explore categories below.
              </p>
              <button
                type="button"
                onClick={onClear}
                className="mt-7 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
              >
                Clear image search
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageSearchResults;
