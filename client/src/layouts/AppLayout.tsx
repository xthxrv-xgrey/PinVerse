import { Outlet } from 'react-router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const AppLayout = () => {
  return (
    <div className="min-h-screen min-w-screen flex flex-row">
      <Sidebar />
      {/* Navbar */}
      <div className="w-full">
        <Header />
        {/* Main Content */}
        <main className="bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
