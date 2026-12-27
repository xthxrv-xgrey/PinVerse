import {
  Bell,
  BookmarkCheck,
  CircleFadingPlus,
  Compass,
  House,
  MessagesCircle,
  Settings,
  type LucideIcon,
} from 'lucide-react';

import { Link, useLocation, useNavigate } from 'react-router';

import logo from '@/assets/logo/logo.png';

const navItems: {
  path: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { path: '/', label: 'Home', icon: House },
  { path: '/explore', label: 'Explore', icon: Compass },
  { path: '/profile', label: 'Saved', icon: BookmarkCheck },
  { path: '/create', label: 'Create', icon: CircleFadingPlus },
  { path: '/', label: 'Notifications', icon: Bell },
  { path: '/', label: 'Messages', icon: MessagesCircle },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path: string): boolean =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);

  const renderIcon = (Icon: LucideIcon, active: boolean) => (
    <Icon
      size={24}
      strokeWidth={active ? 2.2 : 1.8}
      color={active ? '#000000' : '#656565'}
      className="transition-all duration-200 active:scale-95"
    />
  );

  return (
    <aside className="h-screen w-20 border-r border-foreground flex flex-col items-center px-4 py-4 gap-10">
      {/* Logo */}
      <div
        onClick={() => navigate('/')}
        className="flex justify-center items-center cursor-pointer p-2"
      >
        <img src={logo} alt="Logo" className="h-10 w-10 object-contain" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col items-center gap-10">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = isActive(path);

          return (
            <Link
              key={label}
              to={path}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              title={label}
              className="flex items-center justify-center hover:scale-110 transition-transform duration-200"
            >
              {renderIcon(Icon, active)}
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <Link
        to="/settings"
        aria-label="Settings"
        title="Settings"
        aria-current={isActive('/settings') ? 'page' : undefined}
        className="flex items-center justify-center hover:scale-110 transition-transform duration-200"
      >
        {renderIcon(Settings, isActive('/settings'))}
      </Link>
    </aside>
  );
};

export default Sidebar;
