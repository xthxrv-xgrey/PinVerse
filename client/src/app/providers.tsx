import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './query-client';

import AuthInitializer from '@/features/auth/ui/AuthInitializer';

interface AppProvidersProps {
  children: React.ReactNode;
}

const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthInitializer>{children}</AuthInitializer>
    </QueryClientProvider>
  );
};

export default AppProviders;
