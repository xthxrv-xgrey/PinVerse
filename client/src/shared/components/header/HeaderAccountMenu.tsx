import { useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  ChevronDown,
  CircleUserRound,
  Loader2,
  LogOut,
  User,
} from "lucide-react";
import type { AppDispatch, RootState } from "@/app/store";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { logoutAll, logoutUser } from "@/features/auth/state/authAction";
import { useImageSearch } from "@/features/pins/context/imageSearchContext";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const HeaderAccountMenu = () => {
  const { user } = useAuth();
  const { clear: clearImageSearch } = useImageSearch();
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector((state: RootState) => state.auth.isLoading);
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async (everywhere: boolean) => {
    try {
      await dispatch(everywhere ? logoutAll() : logoutUser()).unwrap();
      clearImageSearch();
      toast.success(everywhere ? "Logged out of all devices" : "Logged out");
      setMenuOpen(false);
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  if (!user) {
    if (isLoading) return null;

    return (
      <a
        href={`${apiBaseUrl}/api/v1/auth/google`}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-3 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover sm:h-12 sm:px-5"
      >
        <CircleUserRound size={17} strokeWidth={1.8} aria-hidden="true" />
        <span className="hidden sm:inline">Sign in</span>
      </a>
    );
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Account menu"
        aria-expanded={menuOpen}
        className={`flex h-11 items-center gap-2 rounded-[var(--radius-control)] border px-1.5 transition-colors sm:h-12 ${
          menuOpen
            ? "border-foreground bg-surface"
            : "border-border bg-background hover:border-foreground"
        }`}
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt=""
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-foreground">
            <CircleUserRound size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
        )}

        <ChevronDown
          size={14}
          strokeWidth={2}
          aria-hidden="true"
          className={`mr-0.5 hidden text-muted-foreground transition-transform duration-150 sm:block ${
            menuOpen ? "rotate-180 text-foreground" : ""
          }`}
        />
      </button>

      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close account menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setMenuOpen(false)}
          />

          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-[var(--radius-control)] border border-foreground bg-background p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
            <Link
              to={`/u/${user.username}`}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-border px-3 py-3 transition-colors hover:bg-surface"
            >
              <p className="truncate font-display text-sm font-bold tracking-tight text-foreground">
                {user.name}
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
                @{user.username}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-subtle-foreground">
                Good eye. Keep it.
              </p>
            </Link>

            <Link
              to={`/u/${user.username}`}
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <User size={16} strokeWidth={1.8} aria-hidden="true" />
              View profile
            </Link>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void logout(false)}
              className="flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
              )}
              Log out
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void logout(true)}
              className="w-full rounded-[var(--radius-control)] px-3 py-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
            >
              Log out of all devices
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default HeaderAccountMenu;
