import { Outlet, useLocation } from 'react-router';

import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const AppLayout = () => {
  const { pathname } = useLocation();
  const isFullScreen = pathname === '/login';

  if (isFullScreen) {
    return (
      <main
        key={pathname}
        className="min-h-screen bg-background text-foreground animate-page-enter"
      >
        <Outlet />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar />

      <div className="flex min-h-screen flex-col md:pl-[72px]">
        <Header />
        <main
          key={pathname}
          className="flex-1 px-2 pb-28 pt-2 sm:px-4 md:px-5 md:pb-12 animate-page-enter"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
