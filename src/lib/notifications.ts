import type { NotificationCategory, NotificationRecord } from "@/types/reminder";

const HISTORY_KEY = "forgetless:notification-history";
const DEDUPE_KEY = "forgetless:notification-dedupe";
const NOTIFICATIONS_ENABLED_KEY = "forgetless:notifications-enabled";

interface NotifyOptions {
  title: string;
  body: string;
  category: NotificationCategory;
  reminderId?: number;
  dedupeKey?: string;
}

function canUseWindow() {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseWindow()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (canUseWindow()) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }
}

function createId() {
  if (canUseWindow() && "crypto" in window && "randomUUID" in window.crypto) {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function areNotificationsEnabled() {
  if (!canUseWindow()) {
    return false;
  }

  return window.localStorage.getItem(NOTIFICATIONS_ENABLED_KEY) !== "false";
}

export function setNotificationsEnabled(enabled: boolean) {
  if (canUseWindow()) {
    window.localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, String(enabled));
  }
}

export function getNotificationHistory() {
  return readJson<NotificationRecord[]>(HISTORY_KEY, []);
}

export function saveNotificationHistory(history: NotificationRecord[]) {
  writeJson(HISTORY_KEY, history.slice(0, 100));
}

export function clearNotificationHistory() {
  saveNotificationHistory([]);
}

export function markAllNotificationsRead() {
  const history = getNotificationHistory().map((notification) => ({
    ...notification,
    read: true,
  }));

  saveNotificationHistory(history);
}

export async function requestNotificationPermission() {
  if (!canUseWindow() || !("Notification" in window)) {
    return "unsupported" as const;
  }

  if (Notification.permission === "granted") {
    return "granted" as const;
  }

  return Notification.requestPermission();
}

function hasAlreadyNotified(key: string) {
  const dedupe = readJson<Record<string, string>>(DEDUPE_KEY, {});
  return Boolean(dedupe[key]);
}

function rememberNotification(key: string) {
  const dedupe = readJson<Record<string, string>>(DEDUPE_KEY, {});
  dedupe[key] = new Date().toISOString();
  writeJson(DEDUPE_KEY, dedupe);
}

export function resetNotificationDedupe() {
  writeJson(DEDUPE_KEY, {});
}

export async function notifyUser(options: NotifyOptions) {
  if (options.dedupeKey && hasAlreadyNotified(options.dedupeKey)) {
    return { sent: false, skipped: true };
  }

  const record: NotificationRecord = {
    id: createId(),
    title: options.title,
    body: options.body,
    category: options.category,
    reminderId: options.reminderId,
    createdAt: new Date().toISOString(),
    read: false,
  };

  saveNotificationHistory([record, ...getNotificationHistory()]);

  if (options.dedupeKey) {
    rememberNotification(options.dedupeKey);
  }

  if (!areNotificationsEnabled() || !canUseWindow() || !("Notification" in window)) {
    return { sent: false, skipped: false };
  }

  if (Notification.permission === "default") {
    await requestNotificationPermission();
  }

  if (Notification.permission === "granted") {
    new Notification(options.title, {
      body: options.body,
      icon: "/favicon.ico",
      tag: options.dedupeKey,
    });

    return { sent: true, skipped: false };
  }

  return { sent: false, skipped: false };
}
