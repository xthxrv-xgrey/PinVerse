import {
  Bell,
  BookmarkCheck,
  Compass,
  House,
  MessagesCircle,
  Plus,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router';

import logo from '@/assets/logo/logo.png';

const navItems: {
  path: string;
  label: string;
  icon: LucideIcon;
  accent?: boolean;
}[] = [
  { path: '/', label: 'Home', icon: House },
  { path: '/explore', label: 'Explore', icon: Compass },
  { path: '/create', label: 'Create', icon: Plus, accent: true },
  { path: '/profile', label: 'Saved', icon: BookmarkCheck },
  { path: '/', label: 'Notifications', icon: Bell },
  { path: '/', label: 'Messages', icon: MessagesCircle },
];

const Sidebar = () => {
  const { pathname } = useLocation();

  const isActive = (path: string, label: string): boolean => {
    if (label === 'Notifications' || label === 'Messages') return false;
    return path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <>
      {/* Desktop Left Icon Rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col items-center border-r border-border bg-background/95 py-5 md:flex">
        <Link
          to="/"
          aria-label="PinVerse Home"
          className="mb-8 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <img src={logo} alt="PinVerse" className="h-8 w-8 object-contain" />
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-1 flex-col items-center gap-3">
          {navItems.map(({ path, label, icon: Icon, accent }) => {
            const active = isActive(path, label);

            if (accent) {
              return (
                <Link
                  key={label}
                  to={path}
                  aria-label={label}
                  title={label}
                  aria-current={active ? 'page' : undefined}
                  className={`my-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-all duration-150 hover:scale-105 hover:bg-accent-hover active:scale-95 ${
                    active ? 'ring-2 ring-accent/40 ring-offset-2 ring-offset-background' : ''
                  }`}
                >
                  <Icon size={22} strokeWidth={2.4} />
                </Link>
              );
            }

            return (
              <Link
                key={label}
                to={path}
                aria-label={label}
                title={label}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-150 active:scale-95 ${
                  active
                    ? 'bg-hover text-foreground'
                    : 'text-muted-foreground hover:bg-hover/70 hover:text-foreground'
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[14px] h-5 w-1 rounded-r-full bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2">
          <Link
            to="/settings"
            aria-label="Settings"
            title="Settings"
            aria-current={isActive('/settings', 'Settings') ? 'page' : undefined}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 ${
              isActive('/settings', 'Settings')
                ? 'bg-hover text-foreground'
                : 'text-muted-foreground hover:bg-hover hover:text-foreground'
            }`}
          >
            <Settings size={19} strokeWidth={1.8} />
          </Link>
        </div>
      </aside>

      {/* Mobile Floating Bottom Glass Dock */}
      <nav
        aria-label="Mobile navigation"
        className="glass-panel fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-2xl px-1.5 backdrop-blur-md md:hidden"
      >
        {navItems.map(({ path, label, icon: Icon, accent }) => {
          const active = isActive(path, label);

          if (accent) {
            return (
              <Link
                key={label}
                to={path}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-transform duration-150 active:scale-95"
              >
                <Icon size={21} strokeWidth={2.4} />
              </Link>
            );
          }

          return (
            <Link
              key={label}
              to={path}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`flex h-11 w-10 items-center justify-center rounded-xl transition-colors duration-150 ${
                active ? 'bg-hover text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
            </Link>
          );
        })}

        <Link
          to="/settings"
          aria-label="Settings"
          aria-current={isActive('/settings', 'Settings') ? 'page' : undefined}
          className={`flex h-11 w-10 items-center justify-center rounded-xl transition-colors duration-150 ${
            isActive('/settings', 'Settings')
              ? 'bg-hover text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Settings size={20} strokeWidth={1.8} />
        </Link>
      </nav>
    </>
  );
};

export default Sidebar;
