import { LogOut } from 'lucide-react';
import { useLogout } from '../hooks/useLogout';

const LogoutButton = () => {
  const logout = useLogout();

  return (
    <button
      type="button"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
      className="flex bg-background p-4 border-3 rounded-full border-blue-500 gap-5 justify-center items-center"
    >
      <LogOut size={24} />
      {logout.isPending ? 'Logging out...' : 'Logout'}
    </button>
  );
};

export default LogoutButton;
