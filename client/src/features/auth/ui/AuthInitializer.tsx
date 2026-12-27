import logo from '@/assets/logo/logo.png';
import { useAuthBootstrap } from '../hooks/useAuthBootstrap';

interface AuthInitializerProps {
  children: React.ReactNode;
}

const AuthInitializer = ({ children }: AuthInitializerProps) => {
  const { isPending } = useAuthBootstrap();

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
        <img
          src={logo}
          alt="PinVerse"
          className="h-10 w-10 animate-pulse object-contain opacity-90"
        />
        <p className="text-sm font-medium text-muted-foreground">Loading PinVerse…</p>
      </div>
    );
  }

  return children;
};

export default AuthInitializer;
