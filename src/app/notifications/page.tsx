"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import {
  clearNotificationHistory,
  getNotificationHistory,
  markAllNotificationsRead,
  requestNotificationPermission,
} from "@/lib/notifications";
import type { NotificationRecord } from "@/types/reminder";

const categoryClasses: Record<NotificationRecord["category"], string> = {
  "Reminder Due": "border-amber-300/30 bg-amber-400/10 text-amber-200",
  "Location Triggered": "border-cyan-300/30 bg-cyan-400/10 text-cyan-200",
  "Overdue Reminder": "border-rose-300/30 bg-rose-400/10 text-rose-200",
  "AI Suggestion": "border-violet-300/30 bg-violet-400/10 text-violet-200",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  function refresh() {
    setNotifications(getNotificationHistory());
  }

  useEffect(() => {
    const timer = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function markRead() {
    markAllNotificationsRead();
    refresh();
  }

  function clearAll() {
    clearNotificationHistory();
    refresh();
  }

  async function enableNotifications() {
    await requestNotificationPermission();
  }

  return (
    <main className="app-page">
      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-lg border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-xs font-medium text-amber-200">
            <Bell className="size-3.5" aria-hidden="true" />
            Notification Center
          </p>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Notifications</h1>
          <p className="mt-2 text-sm text-[var(--app-muted)]">{unreadCount} unread alerts.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={enableNotifications} className="secondary-button">
            <Bell className="size-4" aria-hidden="true" />
            Enable
          </button>
          <button type="button" onClick={markRead} className="secondary-button">
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark Read
          </button>
          <button type="button" onClick={clearAll} className="danger-button">
            <Trash2 className="size-4" aria-hidden="true" />
            Clear
          </button>
        </div>
      </header>

      <section className="space-y-3">
        {notifications.length === 0 ? (
          <div className="glass-panel p-5 text-sm text-[var(--app-muted)]">No notifications yet.</div>
        ) : (
          notifications.map((notification) => (
            <article key={notification.id} className="glass-panel p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{notification.title}</h2>
                    <span className={`status-pill ${categoryClasses[notification.category]}`}>
                      {notification.category}
                    </span>
                    {!notification.read && (
                      <span className="status-pill border-white/10 bg-white text-black">New</span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--app-muted)]">{notification.body}</p>
                </div>
                <time className="text-sm text-[var(--app-muted)]">
                  {new Date(notification.createdAt).toLocaleString()}
                </time>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
