import { Lock, LogOut } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { toast } from "sonner";
import type { AppDispatch } from "@/app/store";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { logoutAll } from "@/features/auth/state/authAction";
import { useImageSearch } from "@/features/pins/context/imageSearchContext";
import { getApiErrorMessage } from "@/libs/apiError";
import { useUpdateProfileMutation } from "@/features/users/queries/useUserMutations";
import AvatarEditor from "../components/AvatarEditor";
import ProfileForm from "../components/ProfileForm";

const Settings = () => {
  const { user, logout, isLoading } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const { clear: clearImageSearch } = useImageSearch();
  const updateProfile = useUpdateProfileMutation();

  const handleLogoutAll = async () => {
    try {
      await dispatch(logoutAll()).unwrap();
      clearImageSearch();
      toast.success("Logged out of all devices");
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  const handleToggleFollowListsPrivacy = async () => {
    if (!user || updateProfile.isPending) return;
    const nextValue = !user.followListsPrivate;
    try {
      await updateProfile.mutateAsync({ followListsPrivate: nextValue });
      toast.success(
        nextValue
          ? "Follower and following lists are now private"
          : "Follower and following lists are now public",
      );
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Couldn't update privacy setting. Try again."),
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      toast.success("Logged out");
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8 sm:py-12">
      <header className="mb-4 border-b border-border pb-6">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
          Account
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground sm:text-5xl">
          Settings
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Manage your profile and session
          {user ? ` · @${user.username}` : ""}.
        </p>
      </header>

      {user && (
        <>
          <AvatarEditor currentAvatar={user.avatar} name={user.name} />
          <ProfileForm user={user} />

          <section className="rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
                  Privacy
                </p>
                <h2 className="mt-1.5 flex items-center gap-2 font-display text-xl font-bold tracking-[-0.02em] text-foreground">
                  <Lock size={17} strokeWidth={1.8} aria-hidden="true" />
                  Private follower &amp; following lists
                </h2>
                <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                  Only you can see who follows you and who you follow. Counts
                  stay visible to everyone. You may still appear in other
                  people&apos;s public lists.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(user.followListsPrivate)}
                disabled={updateProfile.isPending}
                onClick={() => void handleToggleFollowListsPrivacy()}
                className={
                  user.followListsPrivate
                    ? "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-foreground bg-foreground transition-colors disabled:opacity-50"
                    : "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-border bg-surface transition-colors disabled:opacity-50"
                }
              >
                <span className="sr-only">
                  Toggle private follower and following lists
                </span>
                <span
                  aria-hidden="true"
                  className={
                    user.followListsPrivate
                      ? "inline-block h-5 w-5 translate-x-6 rounded-full bg-background transition-transform"
                      : "inline-block h-5 w-5 translate-x-1 rounded-full bg-foreground transition-transform"
                  }
                />
              </button>
            </div>
          </section>
        </>
      )}

      <section className="rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-subtle-foreground">
              Session
            </p>
            <h2 className="mt-1.5 font-display text-xl font-bold tracking-[-0.02em] text-foreground">
              Sign out
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              End your current session on this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void handleLogout()}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={15} strokeWidth={2} aria-hidden="true" />
              Log out
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void handleLogoutAll()}
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-control)] border border-border bg-background px-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors duration-150 hover:border-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              Log out of all devices
            </button>
          </div>
        </div>
      </section>

      <div className="pt-2 text-center">
        <Link
          to="/privacy"
          className="text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
        >
          Privacy Policy
        </Link>
      </div>
    </div>
  );
};

export default Settings;
