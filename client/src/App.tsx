import { Toaster } from 'sonner';

import AppRoutes from './routes/AppRoutes';

const App = () => {
  return (
    <>
      <Toaster
        theme="light"
        position="top-right"
        richColors={false}
        expand={false}
        duration={3000}
        visibleToasts={3}
        offset={{
          top: 84,
        }}
        gap={12}
        toastOptions={{
          style: {
            background: 'var(--surface-elevated)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          },
        }}
      />
      <AppRoutes />
    </>
  );
};

export default App;
