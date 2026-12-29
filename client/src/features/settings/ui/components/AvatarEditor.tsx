import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  Camera,
  CircleUserRound,
  Loader2,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import { useUpdateAvatarMutation } from "@/features/users/queries/useUserMutations";
import {
  ALLOWED_IMAGE_TYPES,
  formatFileSize,
  validateImageFile,
} from "@/features/pins/utils/imageFile";

interface AvatarEditorProps {
  currentAvatar: string;
  name: string;
}

const AvatarEditor = ({ currentAvatar, name }: AvatarEditorProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const avatarMutation = useUpdateAvatarMutation();
  const isSaving = avatarMutation.isPending;

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearSelection = () => {
    setFile(null);
    setPreviewUrl("");
    setError("");
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;

    const validationError = validateImageFile(picked);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleSave = async () => {
    if (!file || isSaving) return;

    try {
      setError("");
      await avatarMutation.mutateAsync(file);
      clearSelection();
      toast.success("Avatar updated");
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "Couldn't update avatar. Please try again.",
      );
      setError(message);
      toast.error(message);
    }
  };

  const displayAvatar = previewUrl || currentAvatar;

  return (
    <section className="rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-foreground bg-surface">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={previewUrl ? "New avatar preview" : `${name}'s avatar`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-foreground">
                <CircleUserRound size={40} strokeWidth={1.5} aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
              Photo
            </p>
            <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-foreground">
              Profile avatar
            </h2>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {file
                ? `${file.name} · ${formatFileSize(file.size)}`
                : "JPG, PNG, or WebP up to 10 MB."}
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          onChange={handleFileChange}
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose avatar image"
        />

        <div className="flex flex-wrap gap-2.5">
          {file ? (
            <>
              <button
                type="button"
                disabled={isSaving}
                onClick={clearSelection}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={14} strokeWidth={2} aria-hidden="true" />
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSave()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && (
                  <Loader2
                    size={14}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                )}
                {isSaving ? "Saving…" : "Save avatar"}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera size={14} strokeWidth={2} aria-hidden="true" />
              Change avatar
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-xs font-medium text-foreground"
        >
          <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
};

export default AvatarEditor;
