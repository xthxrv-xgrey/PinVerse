import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useCreatePinMutation } from "@/features/pins/queries/usePinMutations";
import { useGenerateTitleMutation } from "@/features/pins/queries/useGenerateTitleMutation";
import {
  ALLOWED_IMAGE_TYPES,
  formatFileSize,
  validateImageFile,
} from "@/features/pins/utils/imageFile";
import ConfirmDialog from "@/shared/components/ConfirmDialog";

const MAX_TITLE_LENGTH = 100;

const CreatePin = () => {
  const createPinMutation = useCreatePinMutation();
  const titleMutation = useGenerateTitleMutation();
  const saving = createPinMutation.isPending;
  const generatingTitle = titleMutation.isPending;
  const { cancel: cancelTitleGeneration } = titleMutation;

  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef("");
  const fileRef = useRef<File | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [titleError, setTitleError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Dialog states so we never overwrite typed text without asking.
  const [confirmRegenerateOpen, setConfirmRegenerateOpen] = useState(false);
  const [pendingSuggestedTitle, setPendingSuggestedTitle] = useState<
    string | null
  >(null);

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  useEffect(() => {
    fileRef.current = file;
  }, [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = (picked?: File) => {
    if (!picked) return;

    const validationError = validateImageFile(picked);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Abort any in-flight title request for the previous image.
    cancelTitleGeneration();
    setConfirmRegenerateOpen(false);
    setPendingSuggestedTitle(null);
    setTitleError("");
    setError("");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    cancelTitleGeneration();
    setConfirmRegenerateOpen(false);
    setPendingSuggestedTitle(null);
    setTitleError("");
    setFile(null);
    setPreview("");
    setError("");
  };

  const runGenerateTitle = async (allowOverwrite: boolean) => {
    const activeFile = fileRef.current;
    if (!activeFile || generatingTitle) return;

    setConfirmRegenerateOpen(false);
    setPendingSuggestedTitle(null);
    setTitleError("");

    try {
      const generated = await titleMutation.generate(activeFile);

      // Cancelled, superseded by a newer request, or image was swapped/removed.
      if (generated === null || fileRef.current !== activeFile) {
        return;
      }

      if (!generated) {
        setTitleError("Couldn't generate a title for this image. Try again.");
        return;
      }

      const clipped = generated.slice(0, MAX_TITLE_LENGTH);
      const hasTypedTitle = titleRef.current.trim().length > 0;

      // If the user typed while the request was running, ask before overwriting.
      if (hasTypedTitle && !allowOverwrite) {
        setPendingSuggestedTitle(clipped);
        return;
      }

      setTitle(clipped);
      toast.success("Title generated");
    } catch (err) {
      if (fileRef.current !== activeFile) return;
      const message = getApiErrorMessage(
        err,
        "Couldn't generate a title. Please try again.",
      );
      setTitleError(message);
      toast.error(message);
    }
  };

  const handleGenerateClick = () => {
    if (!file || generatingTitle || saving) return;

    if (title.trim().length > 0) {
      setConfirmRegenerateOpen(true);
      return;
    }

    void runGenerateTitle(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (saving) return;

    if (!file) {
      setError("Please select an image first.");
      return;
    }

    const form = new FormData();
    form.append("image", file);
    form.append("title", title.trim().slice(0, MAX_TITLE_LENGTH));

    try {
      setError("");
      const pin = await createPinMutation.mutateAsync(form);
      toast.success("Pin published");
      navigate(`/pin/${pin._id}`);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Something went wrong. Please try again."),
      );
    }
  };

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-6xl py-8 sm:py-12 lg:py-14">
        {/* Header */}
        <header className="mb-10 flex items-end justify-between border-b border-border pb-6">
          <div>
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
              Studio — Upload
            </p>

            <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
              Pin something
              <span className="block text-subtle-foreground">
                worth keeping.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Drop a sharp frame, give it a title if it wants one, and hang it
              on the wall.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-12 w-12 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-foreground text-background sm:flex"
          >
            <ImagePlus size={22} strokeWidth={1.8} />
          </div>
        </header>

        {/* Main editor */}
        <form
          onSubmit={submit}
          className="grid items-start gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8"
        >
          {/* Upload panel */}
          <section className="rounded-[var(--radius-card)] border border-border bg-background p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                  Your frame
                </h2>
                <p className="mt-0.5 text-xs text-subtle-foreground">
                  JPG, PNG, or WebP up to 10 MB
                </p>
              </div>

              <span className="rounded-[var(--radius-control)] border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                01
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !preview && inputRef.current?.click()}
              className={`relative flex min-h-96 cursor-pointer items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-dashed transition-colors duration-150 sm:min-h-[480px] ${
                dragging
                  ? "border-2 border-foreground bg-secondary"
                  : preview
                    ? "border-transparent bg-surface"
                    : "border-foreground/30 bg-surface hover:border-foreground hover:bg-secondary/70"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={pickFile}
                className="hidden"
              />

              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Pin preview"
                    className="absolute inset-0 h-full w-full object-contain"
                  />

                  <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-foreground px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-background">
                    <CheckCircle2 size={13} strokeWidth={2} aria-hidden="true" />
                    Ready
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                    className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background text-foreground transition-colors hover:bg-foreground hover:text-background"
                    aria-label="Remove image"
                  >
                    <X size={17} strokeWidth={2} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      inputRef.current?.click();
                    }}
                    className="absolute bottom-3.5 right-3.5 inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
                  >
                    <ImageIcon size={14} strokeWidth={1.8} aria-hidden="true" />
                    Change image
                  </button>
                </>
              ) : (
                <div className="flex max-w-xs flex-col items-center px-6 text-center">
                  <div
                    className={`mb-6 flex h-16 w-16 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background text-foreground transition-transform duration-150 ${
                      dragging ? "scale-105" : ""
                    }`}
                  >
                    <Upload size={24} strokeWidth={1.8} aria-hidden="true" />
                  </div>

                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-foreground">
                    {dragging ? "Drop it right here." : "Drop your image."}
                  </h3>

                  <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                    Drag a file onto the mat, or browse from your device.
                  </p>

                  <span className="mt-7 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover">
                    <ImagePlus size={15} strokeWidth={2} aria-hidden="true" />
                    Choose an image
                  </span>

                  <div className="mt-7 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-subtle-foreground">
                    <span>JPG</span>
                    <span aria-hidden="true">·</span>
                    <span>PNG</span>
                    <span aria-hidden="true">·</span>
                    <span>WEBP</span>
                    <span aria-hidden="true">·</span>
                    <span>10 MB</span>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-sm text-foreground"
              >
                <AlertCircle
                  size={17}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    Upload error
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {error}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Details panel */}
          <section className="lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)]">
            <div className="rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
              <div className="mb-7 flex items-start justify-between border-b border-border pb-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
                    Metadata
                  </span>

                  <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-foreground">
                    Pin details
                  </h2>

                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Give it a name. Short works best.
                  </p>
                </div>

                <span className="rounded-[var(--radius-control)] border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                  02
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="pin-title"
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
                    >
                      Pin title
                    </label>

                    <button
                      type="button"
                      disabled={!file || generatingTitle || saving}
                      onClick={handleGenerateClick}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-foreground bg-background px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:border-border disabled:bg-surface disabled:text-subtle-foreground"
                    >
                      {generatingTitle ? (
                        <>
                          <Loader2
                            size={13}
                            className="animate-spin"
                            aria-hidden="true"
                          />
                          Generating…
                        </>
                      ) : (
                        <>
                          <Sparkles
                            size={13}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          Generate title
                        </>
                      )}
                    </button>
                  </div>

                  <input
                    id="pin-title"
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH))
                    }
                    maxLength={MAX_TITLE_LENGTH}
                    placeholder="Name this frame..."
                    className="h-12 w-full rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background"
                  />

                  <div className="mt-2 flex items-center justify-between text-[11px] text-subtle-foreground">
                    <span className="uppercase tracking-[0.12em]">
                      Optional
                    </span>
                    <span className="tabular-nums">
                      {title.length}/{MAX_TITLE_LENGTH}
                    </span>
                  </div>

                  {titleError && (
                    <div
                      role="alert"
                      className="mt-3 flex items-center gap-2 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-3.5 py-2.5 text-xs font-medium text-foreground"
                    >
                      <AlertCircle
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                      <span>{titleError}</span>
                    </div>
                  )}
                </div>

                {/* Preview summary */}
                <div className="rounded-[var(--radius-control)] border border-border bg-surface p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-foreground">
                      <ImageIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                        Selected file
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {file ? file.name : "No image selected yet"}
                      </p>
                    </div>

                    {file && (
                      <CheckCircle2
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0 text-foreground"
                      />
                    )}
                  </div>

                  {file && (
                    <div className="mt-3 border-t border-border pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums text-subtle-foreground">
                      {formatFileSize(file.size)}
                      <span className="mx-2" aria-hidden="true">
                        ·
                      </span>
                      {file.type.split("/")[1].toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!file || saving}
                  className="group flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.16em] text-background transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-secondary disabled:text-subtle-foreground"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Publishing…
                    </>
                  ) : (
                    <>
                      Create your pin
                      <ArrowUpRight
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-5 text-subtle-foreground">
                  Good eye. Keep it on the wall.
                </p>
              </div>
            </div>
          </section>
        </form>
      </div>

      {/* Confirm before replacing an existing typed title */}
      <ConfirmDialog
        open={confirmRegenerateOpen}
        title="Replace current title?"
        description="Generating a new title will replace the text you already entered."
        confirmLabel="Replace title"
        cancelLabel="Keep mine"
        onConfirm={() => void runGenerateTitle(true)}
        onCancel={() => setConfirmRegenerateOpen(false)}
      />

      {/* Confirm if the user typed while title generation was in flight */}
      <ConfirmDialog
        open={pendingSuggestedTitle !== null}
        title="Use generated title?"
        description={`Suggested title: "${pendingSuggestedTitle ?? ""}". Replace what you typed?`}
        confirmLabel="Use title"
        cancelLabel="Keep mine"
        onConfirm={() => {
          if (pendingSuggestedTitle !== null) {
            setTitle(pendingSuggestedTitle);
            toast.success("Title updated");
          }
          setPendingSuggestedTitle(null);
        }}
        onCancel={() => setPendingSuggestedTitle(null)}
      />
    </div>
  );
};

export default CreatePin;
