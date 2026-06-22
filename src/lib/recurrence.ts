import type { Reminder, ReminderInsert, RecurringType } from "@/types/reminder";

function parseCustomDays(recurringType: RecurringType | null | undefined) {
  if (!recurringType?.startsWith("custom:")) {
    return null;
  }

  const days = Number(recurringType.split(":")[1]);
  return Number.isFinite(days) && days > 0 ? days : null;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function hasRecurrence(recurringType: RecurringType | null | undefined) {
  return Boolean(recurringType && recurringType !== "none");
}

export function getRecurringLabel(recurringType: RecurringType | null | undefined) {
  if (!recurringType || recurringType === "none") return "None";
  if (recurringType === "daily") return "Daily";
  if (recurringType === "weekly") return "Weekly";
  if (recurringType === "monthly") return "Monthly";

  const customDays = parseCustomDays(recurringType);
  return customDays ? `Every ${customDays} days` : "Custom";
}

export function getNextOccurrenceDate(reminder: Reminder) {
  if (!reminder.reminder_date || !hasRecurrence(reminder.recurring_type)) {
    return null;
  }

  const nextDate = new Date(`${reminder.reminder_date}T${reminder.reminder_time || "00:00"}`);

  if (Number.isNaN(nextDate.getTime())) {
    return null;
  }

  const customDays = parseCustomDays(reminder.recurring_type);

  if (customDays) {
    nextDate.setDate(nextDate.getDate() + customDays);
  } else if (reminder.recurring_type === "daily") {
    nextDate.setDate(nextDate.getDate() + 1);
  } else if (reminder.recurring_type === "weekly") {
    nextDate.setDate(nextDate.getDate() + 7);
  } else if (reminder.recurring_type === "monthly") {
    nextDate.setMonth(nextDate.getMonth() + 1);
  } else {
    return null;
  }

  return toDateKey(nextDate);
}

export function buildNextRecurringReminder(reminder: Reminder): ReminderInsert | null {
  const nextDate = getNextOccurrenceDate(reminder);

  if (!nextDate) {
    return null;
  }

  return {
    title: reminder.title,
    description: reminder.description || "",
    reminder_date: nextDate,
    reminder_time: reminder.reminder_time || "",
    location: reminder.location || "",
    completed: false,
    category: reminder.category || "general",
    priority: reminder.priority || "medium",
    latitude: reminder.latitude,
    longitude: reminder.longitude,
    radius: reminder.radius || 150,
    recurring_type: reminder.recurring_type || "none",
    updated_at: new Date().toISOString(),
  };
}
