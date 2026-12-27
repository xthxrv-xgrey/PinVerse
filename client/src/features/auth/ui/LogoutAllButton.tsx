import { LogOut } from 'lucide-react';
import { useLogoutAll } from '../hooks/useLogoutAll';

const LogoutAllButton = () => {
  const logoutAll = useLogoutAll();

  return (
    <button
      type="button"
      onClick={() => logoutAll.mutate()}
      disabled={logoutAll.isPending}
      className="flex bg-background p-4 border-3 rounded-full border-blue-500 gap-5 justify-center items-center"
    >
      <LogOut size={24} />
      {logoutAll.isPending ? 'Logging out...' : 'Logout all'}
    </button>
  );
};

export default LogoutAllButton;
