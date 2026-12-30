import HeaderAccountMenu from "./header/HeaderAccountMenu";
import HeaderSearchForm from "./header/HeaderSearchForm";
import HeaderNotificationsBell from "@/features/notifications/ui/components/HeaderNotificationsBell";

const Header = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur-md md:pt-0">
      <div className="flex h-[var(--spacing-header)] items-center gap-2 px-3 sm:gap-4 sm:px-5 lg:px-7">
        <HeaderSearchForm />
        <HeaderNotificationsBell />
        <div className="hidden md:block">
          <HeaderAccountMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
