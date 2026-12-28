import { Outlet } from "react-router";
import Header from "@/shared/components/Header";
import Sidebar from "@/shared/components/Sidebar";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-white">
      <Sidebar />

      <div className="pb-24 md:pb-4 md:pl-18">
        <Header />
        <main className="px-2 sm:px-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
