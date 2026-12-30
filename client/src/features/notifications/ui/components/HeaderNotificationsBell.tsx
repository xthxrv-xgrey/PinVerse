import { Bell } from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useUnreadNotificationsQuery } from "../../queries/useNotifications";

const HeaderNotificationsBell = () => {
  const { isAuthenticated } = useAuth();
  const unreadQuery = useUnreadNotificationsQuery();

  if (!isAuthenticated) return null;

  const count = unreadQuery.data ?? 0;
  const label =
    count > 0 ? `Notifications (${count} unread)` : "Notifications";

  return (
    <Link
      to="/notifications"
      aria-label={label}
      title={label}
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background text-foreground transition-colors duration-150 hover:border-foreground hover:bg-surface md:h-10 md:w-10"
    >
      <Bell size={18} strokeWidth={1.8} aria-hidden="true" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold tabular-nums text-background ring-2 ring-background"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
};

export default HeaderNotificationsBell;
