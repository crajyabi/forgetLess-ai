"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Database,
  Download,
  MapPin,
  Moon,
  ShieldAlert,
  Sun,
  Trash2,
  User,
} from "lucide-react";
import {
  requestNotificationPermission,
  setNotificationsEnabled as persistNotificationsEnabled,
} from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import type { Reminder } from "@/types/reminder";

const GEOFENCE_ENABLED_KEY = "forgetless:geofence-enabled";
const THEME_KEY = "forgetless:theme";

type ThemeMode = "system" | "dark" | "light";

function csvEscape(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");

  if (theme === "system") {
    root.classList.add(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    return;
  }

  root.classList.add(theme);
}

export default function SettingsPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [geofenceEnabled, setGeofenceEnabled] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [status, setStatus] = useState<string | null>(null);

  const loadReminders = useCallback(async () => {
    const { data } = await supabase.from("reminders").select("*").order("id", { ascending: false });
    setReminders((data || []) as Reminder[]);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReminders();
      const storedTheme = (window.localStorage.getItem(THEME_KEY) || "system") as ThemeMode;
      const storedNotifications = window.localStorage.getItem("forgetless:notifications-enabled") !== "false";
      const storedGeofence = window.localStorage.getItem(GEOFENCE_ENABLED_KEY) !== "false";

      setTheme(storedTheme);
      setNotificationsEnabled(storedNotifications);
      setGeofenceEnabled(storedGeofence);
      applyTheme(storedTheme);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadReminders]);

  function updateNotifications(enabled: boolean) {
    setNotificationsEnabled(enabled);
    persistNotificationsEnabled(enabled);
  }

  function updateGeofence(enabled: boolean) {
    setGeofenceEnabled(enabled);
    window.localStorage.setItem(GEOFENCE_ENABLED_KEY, String(enabled));
    window.dispatchEvent(new StorageEvent("storage", { key: GEOFENCE_ENABLED_KEY }));
  }

  function updateTheme(nextTheme: ThemeMode) {
    setTheme(nextTheme);
    window.localStorage.setItem(THEME_KEY, nextTheme);
    applyTheme(nextTheme);
  }

  async function enableBrowserNotifications() {
    const permission = await requestNotificationPermission();
    setStatus(`Notification permission: ${permission}`);
  }

  function exportJson() {
    downloadFile(
      "forgetless-reminders.json",
      JSON.stringify(reminders, null, 2),
      "application/json",
    );
  }

  function exportCsv() {
    const headers = [
      "id",
      "title",
      "description",
      "reminder_date",
      "reminder_time",
      "location",
      "completed",
      "category",
      "priority",
      "latitude",
      "longitude",
      "radius",
      "recurring_type",
      "last_triggered",
      "updated_at",
    ];
    const rows = reminders.map((reminder) => headers.map((header) => csvEscape(reminder[header as keyof Reminder])).join(","));
    downloadFile("forgetless-reminders.csv", [headers.join(","), ...rows].join("\n"), "text/csv");
  }

  async function deleteCompletedReminders() {
    const confirmed = window.confirm("Delete completed reminders?");

    if (!confirmed) {
      return;
    }

    const { error } = await supabase.from("reminders").delete().eq("completed", true);
    setStatus(error ? error.message : "Completed reminders deleted.");
    await loadReminders();
  }

  async function deleteAllReminders() {
    const confirmed = window.confirm("Delete all reminders?");

    if (!confirmed) {
      return;
    }

    const { error } = await supabase.from("reminders").delete().neq("id", -1);
    setStatus(error ? error.message : "All reminders deleted.");
    await loadReminders();
  }

  return (
    <main className="app-page">
      <header className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
          <Database className="size-3.5" aria-hidden="true" />
          Control Center
        </p>
        <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Settings</h1>
        <p className="mt-2 text-sm text-[var(--app-muted)]">{reminders.length} reminders connected.</p>
      </header>

      {status && (
        <div className="mb-5 rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
          {status}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            <User className="size-5 text-cyan-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Account</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">{reminders.length}</p>
              <p className="text-sm text-[var(--app-muted)]">Total</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">{reminders.filter((reminder) => reminder.completed).length}</p>
              <p className="text-sm text-[var(--app-muted)]">Completed</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">{reminders.filter((reminder) => !reminder.completed).length}</p>
              <p className="text-sm text-[var(--app-muted)]">Pending</p>
            </div>
          </div>
        </section>

        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            <Bell className="size-5 text-amber-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Notifications</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(event) => updateNotifications(event.target.checked)}
                className="size-4 accent-cyan-300"
              />
              Enabled
            </label>
            <button type="button" onClick={enableBrowserNotifications} className="secondary-button">
              <Bell className="size-4" aria-hidden="true" />
              Browser Permission
            </button>
          </div>
        </section>

        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            <MapPin className="size-5 text-rose-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Location</h2>
          </div>
          <label className="flex w-fit items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={geofenceEnabled}
              onChange={(event) => updateGeofence(event.target.checked)}
              className="size-4 accent-cyan-300"
            />
            Geofence alerts
          </label>
        </section>

        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            {theme === "light" ? (
              <Sun className="size-5 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="size-5 text-violet-300" aria-hidden="true" />
            )}
            <h2 className="text-xl font-semibold">Theme</h2>
          </div>
          <select
            value={theme}
            onChange={(event) => updateTheme(event.target.value as ThemeMode)}
            className="input-field max-w-xs"
          >
            <option value="system">System</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </section>

        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            <Download className="size-5 text-emerald-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Export</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={exportJson} className="secondary-button">
              <Download className="size-4" aria-hidden="true" />
              JSON
            </button>
            <button type="button" onClick={exportCsv} className="secondary-button">
              <Download className="size-4" aria-hidden="true" />
              CSV
            </button>
          </div>
        </section>

        <section className="glass-panel p-5">
          <div className="mb-5 flex items-center gap-3">
            <ShieldAlert className="size-5 text-rose-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Danger Zone</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={deleteCompletedReminders} className="danger-button">
              <Trash2 className="size-4" aria-hidden="true" />
              Delete Completed
            </button>
            <button type="button" onClick={deleteAllReminders} className="danger-button">
              <Trash2 className="size-4" aria-hidden="true" />
              Delete All
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
