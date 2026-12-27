import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown, User } from 'lucide-react';

import logo from '@/assets/logo/logo.png';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useAuthStore } from '@/features/auth/state/auth.store';
import GoogleLoginButton from '@/features/auth/ui/GoogleLoginButton';
import LogoutAllButton from '@/features/auth/ui/LogoutAllButton';
import LogoutButton from '@/features/auth/ui/LogoutButton';

import Searchbar from './Searchbar';

const Header = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const { data: user } = useCurrentUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 px-2 pt-3 sm:px-4 md:px-5">
      <div className="glass-bar mx-auto flex h-16 max-w-[1920px] items-center gap-2.5 rounded-2xl px-2.5 backdrop-blur-md sm:gap-3 sm:px-3.5 md:backdrop-blur-xl">
        {/* Mobile Brand Mark */}
        <Link
          to="/"
          aria-label="PinVerse Home"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 hover:scale-105 active:scale-95 md:hidden"
        >
          <img src={logo} alt="PinVerse" className="h-7 w-7 object-contain" />
        </Link>

        {/* Search Field */}
        <Searchbar />

        {/* Auth Actions */}
        {!accessToken ? (
          <div className="shrink-0">
            <GoogleLoginButton compact />
          </div>
        ) : (
          <div ref={menuRef} className="relative flex shrink-0 items-center gap-1.5">
            <Link
              to="/profile"
              aria-label="Your profile"
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || 'Avatar'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={18} className="text-muted-foreground" />
              )}
            </Link>

            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-9 w-7 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors duration-150 hover:bg-hover hover:text-foreground"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="glass-panel animate-menu-enter absolute right-0 top-13 z-40 w-60 overflow-hidden rounded-2xl p-2 backdrop-blur-md md:backdrop-blur-xl"
              >
                {user && (
                  <div className="mb-1.5 border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                )}

                <div className="flex flex-col gap-0.5">
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover"
                  >
                    <User size={16} className="text-muted-foreground" />
                    Profile
                  </Link>
                </div>

                <div className="mt-1.5 flex flex-col gap-0.5 border-t border-border pt-1.5">
                  <LogoutButton onAction={() => setMenuOpen(false)} />
                  <LogoutAllButton onAction={() => setMenuOpen(false)} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
