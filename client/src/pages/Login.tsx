import { Navigate } from 'react-router';

import { useAuthStore } from '@/features/auth/state/auth.store';
import GoogleLoginButton from '@/features/auth/ui/GoogleLoginButton';

const Login = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthReady = useAuthStore((state) => state.isAuthReady);

  if (!isAuthReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Checking your session...</p>
      </div>
    );
  }

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="text-gray-500">Use your Google account to continue.</p>
      <div className="w-full max-w-sm">
        <GoogleLoginButton />
      </div>
    </div>
  );
};

export default Login;
