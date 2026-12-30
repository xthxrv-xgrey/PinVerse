import HeaderAccountMenu from "./header/HeaderAccountMenu";
import HeaderSearchForm from "./header/HeaderSearchForm";
import HeaderNotificationsBell from "@/features/notifications/ui/components/HeaderNotificationsBell";

const Header = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="flex h-[var(--spacing-header)] items-center gap-2 px-3 sm:gap-4 sm:px-5 lg:px-7">
        <HeaderSearchForm />
        <HeaderNotificationsBell />
        <HeaderAccountMenu />
      </div>
    </header>
  );
};

export default Header;
