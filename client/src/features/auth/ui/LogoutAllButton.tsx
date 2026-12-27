import { LogOut } from 'lucide-react';

import { useLogoutAll } from '../hooks/useLogoutAll';

interface LogoutAllButtonProps {
  onAction?: () => void;
  variant?: 'menu' | 'button';
}

const LogoutAllButton = ({ onAction, variant = 'menu' }: LogoutAllButtonProps) => {
  const logoutAll = useLogoutAll();

  const handleClick = () => {
    logoutAll.mutate(undefined, {
      onSuccess: () => onAction?.(),
    });
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={logoutAll.isPending}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-destructive/30 bg-accent-soft px-5 py-2.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut size={16} />
        {logoutAll.isPending ? 'Signing out…' : 'Log out all devices'}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      onClick={handleClick}
      disabled={logoutAll.isPending}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut size={16} />
      {logoutAll.isPending ? 'Signing out…' : 'Log out all devices'}
    </button>
  );
};

export default LogoutAllButton;
