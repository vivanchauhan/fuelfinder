"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useNotifications } from "@/features/notifications/hooks/queries";
import {
  useMarkAllAsRead,
  useMarkAsRead,
} from "@/features/notifications/hooks/mutations";

export function NotificationsBell() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? "";
  const [open, setOpen] = useState(false);

  const { data: notifications = [] } = useNotifications(userId);
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  if (!isAuthenticated || !user) {
    return null;
  }

  const unreadCount = notifications.filter((item) => !item.is_read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background text-foreground transition-colors hover:bg-muted"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-popover shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllAsRead.mutate(userId)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  You&apos;re all caught up.
                </p>
              ) : (
                notifications.slice(0, 10).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!item.is_read) {
                        markAsRead.mutate(item.id);
                      }
                    }}
                    className={`block w-full px-4 py-3 text-left transition-colors hover:bg-muted/50 ${
                      !item.is_read ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{item.title}</p>
                      {!item.is_read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    {item.body && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.body}
                      </p>
                    )}
                    {item.created_at && (
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
