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
import logo from "@/assets/logo/logo.png";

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
  { path: "/notifications", label: "Notifications", icon: Bell },
  { path: "/messages", label: "Messages", icon: MessagesCircle },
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
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-18 flex-col items-center border-r border-border bg-background/95 py-5 md:flex">
        <Link
          to="/"
          aria-label="PinVerse Home"
          className="mb-8 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <img src={logo} alt="PinVerse" className="h-8 w-8 object-contain" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-1 flex-col items-center gap-3"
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
                className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-150 active:scale-95 ${
                  accent
                    ? `bg-accent text-accent-foreground hover:bg-red-500 ${
                        active ? "ring-2 ring-black/70 ring-offset-2" : ""
                      }`
                    : active
                      ? "bg-gray-200 text-foreground"
                      : "text-muted-foreground hover:bg-hover/70 hover:scale-105 hover:text-black"
                }`}
              >
                <Icon size={21} strokeWidth={active || accent ? 2.3 : 1.8} />

                {active && !accent && (
                  <span className="absolute -left-3.5 h-5 w-1 rounded-r-full bg-red-500" />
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
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
            isActive("/settings")
              ? "bg-hover text-foreground"
              : "text-muted-foreground hover:bg-hover hover:text-foreground"
          }`}
        >
          <Settings size={19} strokeWidth={1.8} />
        </Link>
      </aside>

      {/* Mobile Floating Bottom Glass Dock */}
      <nav
        aria-label="Mobile navigation"
        className="
          glass-panel
          fixed
          inset-x-3
          bottom-[calc(env(safe-area-inset-bottom)+12px)]
          z-50
          flex
          h-17
          items-center
          justify-around
          rounded-2xl
          border
          border-white/20
          bg-background/75
          px-1.5
          shadow-[0_8px_32px_rgba(0,0,0,0.12)]
          backdrop-blur-xl
          md:hidden
        "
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
              className={`
                relative
                flex
                h-11
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                transition-all
                duration-200
                active:scale-90
                ${
                  accent
                    ? "h-12 w-12 rounded-2xl bg-accent text-accent-foreground shadow-md hover:bg-accent-hover"
                    : active
                      ? "bg-hover text-foreground"
                      : "text-muted-foreground hover:bg-hover/70 hover:text-foreground"
                }
              `}
            >
              <Icon
                size={accent ? 23 : 20}
                strokeWidth={active || accent ? 2.3 : 1.8}
              />

              {active && !accent && (
                <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}

        <Link
          to="/settings"
          aria-label="Settings"
          title="Settings"
          aria-current={isActive("/settings") ? "page" : undefined}
          className={`flex h-11 w-10 shrink-0 items-center justify-center rounded-xl transition-all active:scale-90 ${
            isActive("/settings")
              ? "bg-hover text-foreground"
              : "text-muted-foreground hover:bg-hover hover:text-foreground"
          }`}
        >
          <Settings size={20} strokeWidth={1.8} />
        </Link>
      </nav>
    </>
  );
};

export default Sidebar;
