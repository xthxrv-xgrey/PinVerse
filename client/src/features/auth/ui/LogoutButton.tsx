import { LogOut } from 'lucide-react';

import { useLogout } from '../hooks/useLogout';

interface LogoutButtonProps {
  onAction?: () => void;
  variant?: 'menu' | 'button';
}

const LogoutButton = ({ onAction, variant = 'menu' }: LogoutButtonProps) => {
  const logout = useLogout();

  const handleClick = () => {
    logout.mutate(undefined, {
      onSuccess: () => onAction?.(),
    });
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={logout.isPending}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut size={16} />
        {logout.isPending ? 'Logging out…' : 'Log out'}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      onClick={handleClick}
      disabled={logout.isPending}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut size={16} className="text-muted-foreground" />
      {logout.isPending ? 'Logging out…' : 'Log out'}
    </button>
  );
};

export default LogoutButton;
