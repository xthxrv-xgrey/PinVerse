import { useAuthBootstrap } from '../hooks/useAuthBootstrap';

interface AuthInitializerProps {
  children: React.ReactNode;
}

const AuthInitializer = ({ children }: AuthInitializerProps) => {
  const { isPending } = useAuthBootstrap();

  if (isPending) {
    return <div>Initializing session...</div>;
  }

  return children;
};

export default AuthInitializer;
