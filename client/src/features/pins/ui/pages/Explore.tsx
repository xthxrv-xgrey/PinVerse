import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { ArrowRight, Image as ImageIcon, TrendingUp } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSearchByImageMutation } from "@/features/pins/queries/useSearchByImageMutation";
import { validateImageFile } from "@/features/pins/utils/imageFile";
import ExploreCategories from "@/features/pins/ui/components/explore/ExploreCategories";
import ExploreHero from "@/features/pins/ui/components/explore/ExploreHero";
import ExploreSearchResults from "@/features/pins/ui/components/explore/ExploreSearchResults";
import ExploreTags from "@/features/pins/ui/components/explore/ExploreTags";
import ImageSearchPanel from "@/features/pins/ui/components/explore/ImageSearchPanel";
import ImageSearchResults from "@/features/pins/ui/components/explore/ImageSearchResults";
import { EXPLORE_TAGS } from "@/features/pins/ui/components/explore/exploreData";

const Explore = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);

  const imageSearch = useSearchByImageMutation();
  const { search: runImageSearch, cancel: cancelImageSearch } = imageSearch;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleGuestAttempt = useCallback(() => {
    const message = "Please sign in to search by image.";
    setImageError(message);
    toast.info(message);
  }, []);

  const handleSelectFile = useCallback(
    (file: File) => {
      if (!isAuthenticated) {
        handleGuestAttempt();
        return;
      }

      const validationError = validateImageFile(file);
      if (validationError) {
        setImageError(validationError);
        toast.error(validationError);
        return;
      }

      setImageError(null);
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));

      if (q) {
        setParams({});
      }

      runImageSearch(file);
    },
    [isAuthenticated, handleGuestAttempt, q, setParams, runImageSearch],
  );

  const handleClearImage = useCallback(() => {
    cancelImageSearch();
    setImageFile(null);
    setPreviewUrl("");
    setImageError(null);
  }, [cancelImageSearch]);

  // Allow pasting an image (Ctrl+V / Cmd+V) when not typing inside a form control.
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if (isEditable) return;

      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const pasted = item.getAsFile();
          if (pasted) {
            event.preventDefault();
            handleSelectFile(pasted);
          }
          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleSelectFile]);

  if (q) {
    return <ExploreSearchResults query={q} onClear={() => setParams({})} />;
  }

  if (imageFile && previewUrl) {
    return (
      <ImageSearchResults
        file={imageFile}
        previewUrl={previewUrl}
        pins={imageSearch.pins}
        isPending={imageSearch.isPending}
        isError={imageSearch.isError}
        error={imageSearch.error}
        validationError={imageError}
        onReplaceFile={handleSelectFile}
        onRetry={() => runImageSearch(imageFile)}
        onClear={handleClearImage}
      />
    );
  }

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-[1440px] space-y-14 py-6 sm:space-y-20 sm:py-10">
        <ExploreHero />

        <ImageSearchPanel
          isAuthenticated={isAuthenticated}
          authLoading={authLoading}
          errorMessage={imageError}
          onSelectFile={handleSelectFile}
          onGuestAttempt={handleGuestAttempt}
        />

        <ExploreCategories />

        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
                <TrendingUp size={14} strokeWidth={1.8} aria-hidden="true" />
                Aesthetics
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
                Trending right now.
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Tap any tag to pull the board.
              </p>
            </div>

            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
              {EXPLORE_TAGS.length} tags
            </span>
          </div>

          <ExploreTags active="" />
        </section>

        <section className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] border border-foreground bg-background px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-foreground text-background">
              <ImageIcon size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div>
              <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-foreground sm:text-xl">
                Got something worth hanging?
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Add a frame to the collection.
              </p>
            </div>
          </div>

          <Link
            to="/create"
            className="inline-flex h-12 shrink-0 items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            Create a pin
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
};

export default Explore;
