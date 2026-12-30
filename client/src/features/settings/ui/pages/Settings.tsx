import { LogOut } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AvatarEditor from "../components/AvatarEditor";
import ProfileForm from "../components/ProfileForm";

const Settings = () => {
  const { user, logout, isLoading } = useAuth();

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

          <button
            type="button"
            disabled={isLoading}
            onClick={() => void handleLogout()}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={15} strokeWidth={2} aria-hidden="true" />
            Log out
          </button>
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
