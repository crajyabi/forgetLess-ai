"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getTodayKey, isReminderOverdue, parseReminderDateTime } from "@/lib/analytics";
import { isInsideReminderRadius } from "@/lib/geofence";
import { notifyUser } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import { useGeolocation } from "@/hooks/useGeolocation";
import type { Reminder } from "@/types/reminder";

const GEOFENCE_ENABLED_KEY = "forgetless:geofence-enabled";

function geofencingEnabled() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(GEOFENCE_ENABLED_KEY) !== "false";
}

export default function ReminderAutomation() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [geofenceEnabled, setGeofenceEnabled] = useState(false);
  const geolocation = useGeolocation({ enabled: geofenceEnabled, watch: true });

  const loadReminders = useCallback(async () => {
    const { data } = await supabase.from("reminders").select("*").order("id", { ascending: false });
    setReminders((data || []) as Reminder[]);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setGeofenceEnabled(geofencingEnabled());
      void loadReminders();
    }, 0);

    const interval = window.setInterval(loadReminders, 60000);
    const handleStorage = () => setGeofenceEnabled(geofencingEnabled());

    window.addEventListener("storage", handleStorage);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, [loadReminders]);

  useEffect(() => {
    const now = new Date();
    const todayKey = getTodayKey(now);

    reminders.forEach((reminder) => {
      if (reminder.completed) {
        return;
      }

      const reminderDate = parseReminderDateTime(reminder);

      if (reminderDate && reminderDate.getTime() <= now.getTime() && reminder.reminder_date === todayKey) {
        notifyUser({
          title: reminder.title,
          body: reminder.description || "Reminder due now",
          category: "Reminder Due",
          reminderId: reminder.id,
          dedupeKey: `due:${reminder.id}:${reminder.reminder_date}:${reminder.reminder_time || ""}`,
        });
      }

      if (isReminderOverdue(reminder, now) && reminder.reminder_date !== todayKey) {
        notifyUser({
          title: `Overdue: ${reminder.title}`,
          body: reminder.description || "This reminder is overdue",
          category: "Overdue Reminder",
          reminderId: reminder.id,
          dedupeKey: `overdue:${reminder.id}:${reminder.reminder_date || ""}`,
        });
      }
    });
  }, [reminders]);

  const locationBasedReminders = useMemo(
    () => reminders.filter((reminder) => reminder.latitude != null && reminder.longitude != null && !reminder.completed),
    [reminders],
  );

  useEffect(() => {
    if (!geolocation.position || !geofenceEnabled) {
      return;
    }

    locationBasedReminders.forEach((reminder) => {
      if (!isInsideReminderRadius(geolocation.position!, reminder)) {
        return;
      }

      notifyUser({
        title: reminder.title,
        body: reminder.location || "You are near this reminder location",
        category: "Location Triggered",
        reminderId: reminder.id,
        dedupeKey: `geofence:${reminder.id}`,
      });

      supabase
        .from("reminders")
        .update({ last_triggered: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("id", reminder.id)
        .then(() => undefined);
    });
  }, [geofenceEnabled, geolocation.position, locationBasedReminders]);

  return null;
}
