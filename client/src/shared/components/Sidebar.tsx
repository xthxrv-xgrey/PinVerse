import {
  Bell,
  BookmarkCheck,
  Compass,
  House,
  MessagesCircle,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { Link, useLocation } from "react-router";
import { BrandMark } from "@/shared/components/BrandLogo";

const navItems: {
  path: string;
  label: string;
  icon: LucideIcon;
  accent?: boolean;
}[] = [
  { path: "/", label: "Home", icon: House },
  { path: "/explore", label: "Explore", icon: Compass },
  { path: "/create", label: "Create", icon: Plus, accent: true },
  { path: "/profile", label: "Saved", icon: BookmarkCheck },
  // { path: "/notifications", label: "Notifications", icon: Bell }, // will enable once its a feature
  // { path: "/messages", label: "Messages", icon: MessagesCircle }, // will enable once its a feature
];

const Sidebar = () => {
  const { pathname } = useLocation();

  const isActive = (path: string) => {
    return path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`);
  };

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
          {navItems.map(({ path, label, icon: Icon, accent }) => {
            const active = isActive(path);

            return (
              <Link
                key={label}
                to={path}
                aria-label={label}
                title={label}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
                  accent
                    ? `bg-foreground text-background hover:bg-accent-hover ${
                        active
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : ""
                      }`
                    : active
                      ? "bg-surface text-foreground"
                      : "text-subtle-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                <Icon size={20} strokeWidth={active || accent ? 2.2 : 1.7} />

                {active && !accent && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[13px] h-6 w-[2px] bg-foreground"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/settings"
          aria-label="Settings"
          title="Settings"
          aria-current={isActive("/settings") ? "page" : undefined}
          className={`relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
            isActive("/settings")
              ? "bg-surface text-foreground"
              : "text-subtle-foreground hover:bg-surface hover:text-foreground"
          }`}
        >
          <Settings size={19} strokeWidth={isActive("/settings") ? 2.2 : 1.7} />
          {isActive("/settings") && (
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
          {navItems.map(({ path, label, icon: Icon, accent }) => {
            const active = isActive(path);

            return (
              <Link
                key={label}
                to={path}
                aria-label={label}
                title={label}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
                  accent
                    ? `bg-foreground text-background hover:bg-accent-hover ${
                        active
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : ""
                      }`
                    : active
                      ? "bg-surface text-foreground"
                      : "text-subtle-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                <Icon
                  size={accent ? 21 : 20}
                  strokeWidth={active || accent ? 2.2 : 1.7}
                />

                {active && !accent && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-[10px] h-[2px] w-6 bg-foreground"
                  />
                )}
              </Link>
            );
          })}

          <Link
            to="/settings"
            aria-label="Settings"
            title="Settings"
            aria-current={isActive("/settings") ? "page" : undefined}
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-150 ${
              isActive("/settings")
                ? "bg-surface text-foreground"
                : "text-subtle-foreground hover:bg-surface hover:text-foreground"
            }`}
          >
            <Settings
              size={20}
              strokeWidth={isActive("/settings") ? 2.2 : 1.7}
            />
            {isActive("/settings") && (
              <span
                aria-hidden="true"
                className="absolute -top-[10px] h-[2px] w-6 bg-foreground"
              />
            )}
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
