import { Outlet } from "react-router";
import { ImageSearchProvider } from "@/features/pins/context/ImageSearchProvider";
import Header from "@/shared/components/Header";
import Sidebar from "@/shared/components/Sidebar";

const MainLayout = () => {
  return (
    <ImageSearchProvider>
      <div data-app-shell className="min-h-screen bg-background text-foreground">
        <Sidebar />

        <div className="pb-[calc(env(safe-area-inset-bottom)+5.5rem)] md:pb-10 md:pl-[var(--spacing-sidebar)]">
          <Header />
          <main className="px-3 sm:px-5 lg:px-7">
            <Outlet />
          </main>
        </div>
      </div>
    </ImageSearchProvider>
  );
};

export default MainLayout;
