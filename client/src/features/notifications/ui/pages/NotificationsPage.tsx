import { Link } from "react-router";
import { toast } from "sonner";
import { Bell, CheckCheck, CircleUserRound } from "lucide-react";
import { getApiErrorMessage } from "@/libs/apiError";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../../queries/useNotifications";

const NotificationsPage = () => {
  const notificationsQuery = useNotificationsQuery();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const markReadMutation = useMarkNotificationReadMutation();

  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.notifications) ?? [];
  const hasUnread = notifications.some((n) => !n.readAt);

  const handleMarkAllRead = async () => {
    if (markAllReadMutation.isPending) return;
    try {
      await markAllReadMutation.mutateAsync();
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Couldn't mark notifications as read."),
      );
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8 sm:py-12">
      <header className="flex flex-col items-start justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
            Inbox
          </p>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground sm:text-5xl">
            Notifications
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Recent likes and comments on your pins. Automatically cleared after
            30 days.
          </p>
        </div>

        {hasUnread && (
          <button
            type="button"
            disabled={markAllReadMutation.isPending}
            onClick={() => void handleMarkAllRead()}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors duration-150 hover:bg-accent-hover disabled:opacity-50"
          >
            <CheckCheck size={14} strokeWidth={2} aria-hidden="true" />
            Mark all read
          </button>
        )}
      </header>

      {notificationsQuery.isPending ? (
        <div className="space-y-3">
          <div className="skeleton-shimmer h-20 w-full rounded-[var(--radius-card)]" />
          <div className="skeleton-shimmer h-20 w-full rounded-[var(--radius-card)]" />
          <div className="skeleton-shimmer h-20 w-full rounded-[var(--radius-card)]" />
        </div>
      ) : notificationsQuery.isError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-card)] border border-foreground bg-background p-6 text-center text-sm text-muted-foreground"
        >
          {getApiErrorMessage(
            notificationsQuery.error,
            "Couldn't load notifications.",
          )}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-border bg-background px-6 py-14 text-center">
          <Bell
            size={28}
            strokeWidth={1.6}
            className="text-subtle-foreground"
            aria-hidden="true"
          />
          <p className="font-display text-lg font-bold text-foreground">
            All caught up
          </p>
          <p className="text-sm text-muted-foreground">
            When someone likes or comments on your pins, it will show up here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[var(--radius-card)] border border-border bg-background">
          {notifications.map((item) => {
            const isUnread = !item.readAt;
            const actorName = item.actor?.name ?? "Someone";
            const isFollow = item.type === "follow";
            const actionText = isFollow
              ? "started following you"
              : item.type === "like"
                ? "liked your pin"
                : "commented on your pin";
            const targetHref = isFollow
              ? item.actor?.username
                ? `/u/${item.actor.username}`
                : "/notifications"
              : `/pin/${item.pinId}`;

            return (
              <li key={item._id}>
                <Link
                  to={targetHref}
                  onClick={() => {
                    if (isUnread) {
                      markReadMutation.mutate(item._id);
                    }
                  }}
                  className={`flex items-center gap-4 px-5 py-4 transition-colors duration-150 hover:bg-surface ${
                    isUnread ? "bg-surface/60" : "bg-background"
                  }`}
                >
                  {item.actor?.avatar ? (
                    <img
                      src={item.actor.avatar}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-border"
                    />
                  ) : (
                    <CircleUserRound
                      size={36}
                      strokeWidth={1.5}
                      className="shrink-0 text-subtle-foreground"
                      aria-hidden="true"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-foreground">
                      <span className="font-semibold">{actorName}</span>{" "}
                      <span className="text-muted-foreground">
                        {actionText}
                      </span>
                      {item.pin?.title ? (
                        <>
                          {": "}
                          <span className="font-medium">{item.pin.title}</span>
                        </>
                      ) : null}
                    </p>
                    <p className="text-[11px] text-subtle-foreground">
                      {new Date(item.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  {isUnread && (
                    <span
                      aria-label="Unread"
                      className="h-2.5 w-2.5 shrink-0 rounded-full bg-foreground"
                    />
                  )}

                  {item.pin?.imageUrl && (
                    <img
                      src={item.pin.imageUrl}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-[var(--radius-control)] object-cover ring-1 ring-border"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {notificationsQuery.hasNextPage && (
        <div className="text-center">
          <button
            type="button"
            disabled={notificationsQuery.isFetchingNextPage}
            onClick={() => void notificationsQuery.fetchNextPage()}
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-foreground bg-background px-5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background disabled:opacity-50"
          >
            {notificationsQuery.isFetchingNextPage ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
