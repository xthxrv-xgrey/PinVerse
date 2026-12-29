import { useState, type FormEvent } from "react";
import axios from "axios";
import { toast } from "sonner";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import type { AuthUser } from "@/features/auth/api/auth.api";
import type { UpdateProfilePayload } from "@/features/users/api/users.api";
import { useUpdateProfileMutation } from "@/features/users/queries/useUserMutations";
import {
  PROFILE_LIMITS,
  validateProfileFields,
  type ProfileFieldErrors,
} from "@/features/users/utils/profileValidation";

interface ProfileFormProps {
  user: AuthUser;
}

const inputClass =
  "h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background";

const ProfileForm = ({ user }: ProfileFormProps) => {
  const profileMutation = useUpdateProfileMutation();
  const isSaving = profileMutation.isPending;

  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio ?? "");
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [formError, setFormError] = useState("");

  const normalizedName = name.trim();
  const normalizedUsername = username.trim().toLowerCase();
  const normalizedBio = bio.trim();

  const isDirty =
    normalizedName !== user.name ||
    normalizedUsername !== user.username ||
    normalizedBio !== (user.bio ?? "");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving || !isDirty) return;

    const errors = validateProfileFields({ name, bio, username });
    setFieldErrors(errors);
    setFormError("");

    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload: UpdateProfilePayload = {};
    if (normalizedName !== user.name) payload.name = normalizedName;
    if (normalizedUsername !== user.username) {
      payload.username = normalizedUsername;
    }
    if (normalizedBio !== (user.bio ?? "")) payload.bio = normalizedBio;

    try {
      const updated = await profileMutation.mutateAsync(payload);
      setName(updated.name);
      setUsername(updated.username);
      setBio(updated.bio ?? "");
      setFieldErrors({});
      setFormError("");
      toast.success("Profile updated");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setFieldErrors({ username: "Username is already taken" });
        return;
      }

      const message = getApiErrorMessage(
        err,
        "Couldn't update profile. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <section className="rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
      <div className="mb-6 border-b border-border pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
          Details
        </p>
        <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-foreground">
          Profile information
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update how you appear across PinVerse.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
        {/* Name */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="profile-name"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
            >
              Name
            </label>
            <span className="text-[11px] tabular-nums text-subtle-foreground">
              {name.length}/{PROFILE_LIMITS.nameMax}
            </span>
          </div>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            maxLength={PROFILE_LIMITS.nameMax}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "profile-name-error" : undefined}
            className={inputClass}
          />
          {fieldErrors.name && (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Username */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="profile-username"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
            >
              Username
            </label>
            <span className="text-[11px] tabular-nums text-subtle-foreground">
              {username.length}/{PROFILE_LIMITS.usernameMax}
            </span>
          </div>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 text-sm font-semibold text-subtle-foreground"
            >
              @
            </span>
            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              maxLength={PROFILE_LIMITS.usernameMax}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username
                  ? "profile-username-error"
                  : "profile-username-hint"
              }
              className={`${inputClass} pl-8`}
            />
          </div>
          {fieldErrors.username ? (
            <p
              id="profile-username-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
              {fieldErrors.username}
            </p>
          ) : (
            <p
              id="profile-username-hint"
              className="mt-1.5 text-xs text-subtle-foreground"
            >
              3–30 characters. Letters, numbers, and underscores only.
            </p>
          )}
        </div>

        {/* Bio */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="profile-bio"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
            >
              Bio
            </label>
            <span className="text-[11px] tabular-nums text-subtle-foreground">
              {bio.length}/{PROFILE_LIMITS.bioMax}
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              if (fieldErrors.bio) {
                setFieldErrors((prev) => ({ ...prev, bio: undefined }));
              }
            }}
            maxLength={PROFILE_LIMITS.bioMax}
            placeholder="A short line about what you collect..."
            aria-invalid={Boolean(fieldErrors.bio)}
            aria-describedby={fieldErrors.bio ? "profile-bio-error" : undefined}
            className="w-full resize-none rounded-[var(--radius-control)] border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-foreground focus:bg-background"
          />
          {fieldErrors.bio && (
            <p
              id="profile-bio-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <AlertCircle size={13} strokeWidth={2} aria-hidden="true" />
              {fieldErrors.bio}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background px-4 py-3 text-xs font-medium text-foreground"
          >
            <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-5">
          {isDirty && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setName(user.name);
                setUsername(user.username);
                setBio(user.bio ?? "");
                setFieldErrors({});
                setFormError("");
              }}
              className="inline-flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background px-5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset
            </button>
          )}

          <button
            type="submit"
            disabled={!isDirty || isSaving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-secondary disabled:text-subtle-foreground"
          >
            {isSaving ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Saving…
              </>
            ) : (
              <>
                <Check size={15} strokeWidth={2} aria-hidden="true" />
                Save changes
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ProfileForm;
