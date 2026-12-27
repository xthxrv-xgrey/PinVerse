import { CircleUserRound } from 'lucide-react';
import { useGoogleLogin } from '../hooks/useGoogleLogin';

const GoogleLoginButton = () => {
  const { login } = useGoogleLogin();

  return (
    <button
      type="button"
      onClick={login}
      className="flex bg-background px-4 py-2 text-xs border-3 rounded-full border-blue-500 gap-5 justify-center items-center"
    >
      <CircleUserRound size={24} />
      Continue with Google
    </button>
  );
};

export default GoogleLoginButton;
