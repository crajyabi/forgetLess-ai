export type ReminderPriority = "low" | "medium" | "high" | "urgent" | string;

export type NotificationCategory =
  | "Reminder Due"
  | "Location Triggered"
  | "Overdue Reminder"
  | "AI Suggestion";

export type RecurringType =
  | "none"
  | "daily"
  | "weekly"
  | "monthly"
  | `custom:${number}`
  | string;

export interface Reminder {
  id: number;
  title: string;
  description: string | null;
  reminder_date: string | null;
  reminder_time: string | null;
  location: string | null;
  completed: boolean | null;
  category: string | null;
  priority: ReminderPriority | null;
  latitude: number | null;
  longitude: number | null;
  radius: number | null;
  recurring_type: RecurringType | null;
  last_triggered: string | null;
  created_by: string | null;
  created_at?: string | null;
  updated_at: string | null;
}

export type ReminderInsert = Partial<Omit<Reminder, "id">> & {
  title: string;
};

export type ReminderUpdate = Partial<Omit<Reminder, "id">>;

export interface ReminderFormValues {
  title: string;
  description: string;
  reminder_date: string;
  reminder_time: string;
  location: string;
  category: string;
  priority: ReminderPriority;
  latitude: number | null;
  longitude: number | null;
  radius: number;
  recurring_type: RecurringType;
  custom_interval: number;
}

export interface LocationPoint {
  latitude: number;
  longitude: number;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  createdAt: string;
  reminderId?: number;
  read?: boolean;
}

export const DEFAULT_RADIUS_METERS = 150;

export const REMINDER_CATEGORIES = [
  "general",
  "health",
  "study",
  "work",
  "home",
  "finance",
  "shopping",
  "travel",
] as const;

export const REMINDER_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
