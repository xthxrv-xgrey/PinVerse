import {
  BookmarkCheck,
  CircleUserRound,
  Compass,
  House,
  LogIn,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { Link, useLocation } from "react-router";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { BrandMark } from "@/shared/components/BrandLogo";

interface NavItem {
  id: string;
  to: string;
  label: string;
  icon: LucideIcon;
  accent?: boolean;
  isActive: boolean;
}

const Sidebar = () => {
  const { pathname, search } = useLocation();
  const { user, isLoading } = useAuth();

  const matchesPath = (path: string) =>
    path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`);

  const savedTo = user ? `/u/${user.username}?tab=boards` : "/login";
  const isSavedActive = Boolean(
    user &&
      pathname.toLowerCase() === `/u/${user.username}`.toLowerCase() &&
      new URLSearchParams(search).get("tab") === "boards",
  );

  const navItems: NavItem[] = [
    {
      id: "home",
      to: "/",
      label: "Home",
      icon: House,
      isActive: matchesPath("/"),
    },
    {
      id: "explore",
      to: "/explore",
      label: "Explore",
      icon: Compass,
      isActive: matchesPath("/explore"),
    },
    {
      id: "create",
      to: "/create",
      label: "Create",
      icon: Plus,
      accent: true,
      isActive: matchesPath("/create"),
    },
    {
      id: "saved",
      to: savedTo,
      label: "Saved",
      icon: BookmarkCheck,
      isActive: isSavedActive,
    },
  ];

  const isSettingsActive = matchesPath("/settings");
  const isOwnProfileActive = Boolean(
    user &&
      pathname.toLowerCase() === `/u/${user.username}`.toLowerCase() &&
      new URLSearchParams(search).get("tab") !== "boards",
  );

  return (
    <>
      {/* Desktop Architectural Rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--spacing-sidebar)] flex-col items-center border-r border-border bg-background py-5 md:flex">
        <Link
          to="/"
          aria-label="PinVerse Home"
          title="PinVerse"
          className="mb-8 flex h-11 w-11 items-center justify-center transition-opacity duration-150 hover:opacity-80 active:opacity-70"
        >
          <BrandMark size={32} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-1 flex-col items-center gap-2.5"
        >
          {navItems.map(({ id, to, label, icon: Icon, accent, isActive }) => (
            <Link
              key={id}
              to={to}
              aria-label={label}
              title={label}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
                accent
                  ? `bg-foreground text-background hover:bg-accent-hover ${
                      isActive
                        ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        : ""
                    }`
                  : isActive
                    ? "bg-surface text-foreground"
                    : "text-subtle-foreground hover:bg-surface hover:text-foreground"
              }`}
            >
              <Icon size={20} strokeWidth={isActive || accent ? 2.2 : 1.7} />

              {isActive && !accent && (
                <span
                  aria-hidden="true"
                  className="absolute -left-[13px] h-6 w-[2px] bg-foreground"
                />
              )}
            </Link>
          ))}
        </nav>

        <Link
          to="/settings"
          aria-label="Settings"
          title="Settings"
          aria-current={isSettingsActive ? "page" : undefined}
          className={`relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
            isSettingsActive
              ? "bg-surface text-foreground"
              : "text-subtle-foreground hover:bg-surface hover:text-foreground"
          }`}
        >
          <Settings size={19} strokeWidth={isSettingsActive ? 2.2 : 1.7} />
          {isSettingsActive && (
            <span
              aria-hidden="true"
              className="absolute -left-[13px] h-6 w-[2px] bg-foreground"
            />
          )}
        </Link>
      </aside>

      {/* Mobile Thumb-Friendly Bottom Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="flex h-16 items-center justify-around px-1">
          {navItems.map(({ id, to, label, icon: Icon, accent, isActive }) => (
            <Link
              key={id}
              to={to}
              aria-label={label}
              title={label}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
                accent
                  ? `bg-foreground text-background hover:bg-accent-hover ${
                      isActive
                        ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        : ""
                    }`
                  : isActive
                    ? "bg-surface text-foreground"
                    : "text-subtle-foreground hover:bg-surface hover:text-foreground"
              }`}
            >
              <Icon
                size={accent ? 21 : 20}
                strokeWidth={isActive || accent ? 2.2 : 1.7}
              />

              {isActive && !accent && (
                <span
                  aria-hidden="true"
                  className="absolute -top-[10px] h-[2px] w-6 bg-foreground"
                />
              )}
            </Link>
          ))}

          {!user && isLoading ? (
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)]"
            >
              <span className="skeleton-shimmer h-7 w-7 rounded-full border border-border" />
            </div>
          ) : user ? (
            <Link
              to={`/u/${user.username}`}
              aria-label="Profile"
              title="Profile"
              aria-current={isOwnProfileActive ? "page" : undefined}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
                isOwnProfileActive
                  ? "bg-surface text-foreground"
                  : "text-subtle-foreground hover:bg-surface hover:text-foreground"
              }`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className={`h-7 w-7 rounded-full object-cover ${
                    isOwnProfileActive
                      ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                      : "ring-1 ring-border"
                  }`}
                />
              ) : (
                <CircleUserRound
                  size={21}
                  strokeWidth={isOwnProfileActive ? 2.2 : 1.7}
                />
              )}
              {isOwnProfileActive && (
                <span
                  aria-hidden="true"
                  className="absolute -top-[10px] h-[2px] w-6 bg-foreground"
                />
              )}
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Login"
              title="Login"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-subtle-foreground transition-colors duration-150 hover:bg-surface hover:text-foreground"
            >
              <LogIn size={20} strokeWidth={1.7} />
            </Link>
          )}
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
