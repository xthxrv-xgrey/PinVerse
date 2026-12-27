import { useState } from 'react';
import { Link } from 'react-router';
import { EllipsisVertical } from 'lucide-react';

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

  return (
    <header className="flex flex-row items-center justify-end gap-5 bg-blue-200 p-5">
      <Searchbar />
      {!accessToken && <GoogleLoginButton />}
      {accessToken && (
        <>
          <Link
            to="/profile"
            className="h-10 w-10 overflow-hidden rounded-full transition active:scale-95"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <span className="block h-full w-full bg-gray-200" />
            )}
          </Link>
          <div className="relative">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <EllipsisVertical />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 z-20 flex w-64 flex-col gap-3 rounded-xl bg-white p-3 shadow">
                <LogoutButton />
                <LogoutAllButton />
              </div>
            )}
          </div>
        </>
      )}
    </header>
  );
};

export default Header;
