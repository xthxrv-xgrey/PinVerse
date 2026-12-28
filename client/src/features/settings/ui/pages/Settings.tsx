import { useAuth } from "@/features/auth/hooks/useAuth";

const Settings = () => {
  const { logout, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div>
      <h1>Settings</h1>
      <br />
      <button
        type="button"
        disabled={isLoading}
        onClick={handleLogout}
        className="inline-flex items-center justify-center gap-2 whitespace-nowrap
        rounded-full bg-black px-4 py-3 text-sm font-medium text-white
        hover:bg-neutral-800 disabled:opacity-50
        transform active:scale-95 transition-transform duration-150"
      >
        LogOut
      </button>
    </div>
  );
};

export default Settings;
