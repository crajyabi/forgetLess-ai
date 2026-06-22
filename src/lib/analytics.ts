import type { Reminder } from "@/types/reminder";

export interface CategoryCount {
  category: string;
  count: number;
  completed: number;
  pending: number;
}

export interface ReminderAnalytics {
  totalReminders: number;
  completedReminders: number;
  pendingReminders: number;
  todayReminders: number;
  upcomingReminders: number;
  overdueReminders: number;
  memoryScore: number;
  completionRate: number;
  geofenceReminders: number;
  categoryBreakdown: CategoryCount[];
  recentActivity: Reminder[];
  insights: string[];
}

const HEALTH_KEYWORDS = ["doctor", "health", "medicine", "medication", "walk", "gym", "water", "sleep"];
const STUDY_KEYWORDS = ["study", "class", "assignment", "exam", "read", "course", "learn", "homework"];
const WORK_KEYWORDS = ["meeting", "project", "client", "email", "report", "deadline", "office"];
const HOME_KEYWORDS = ["home", "clean", "laundry", "cook", "repair", "rent"];
const FINANCE_KEYWORDS = ["bill", "bank", "payment", "invoice", "tax", "budget"];
const SHOPPING_KEYWORDS = ["buy", "shop", "grocery", "order", "pickup"];
const TRAVEL_KEYWORDS = ["flight", "train", "ticket", "passport", "hotel", "trip"];

export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseReminderDateTime(reminder: Pick<Reminder, "reminder_date" | "reminder_time">) {
  if (!reminder.reminder_date) {
    return null;
  }

  const time = reminder.reminder_time || "23:59";
  const parsed = new Date(`${reminder.reminder_date}T${time}`);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getReminderCategory(reminder: Pick<Reminder, "category" | "title" | "description">) {
  if (reminder.category?.trim()) {
    return reminder.category.trim().toLowerCase();
  }

  const text = `${reminder.title || ""} ${reminder.description || ""}`.toLowerCase();
  const has = (keywords: string[]) => keywords.some((keyword) => text.includes(keyword));

  if (has(HEALTH_KEYWORDS)) return "health";
  if (has(STUDY_KEYWORDS)) return "study";
  if (has(WORK_KEYWORDS)) return "work";
  if (has(HOME_KEYWORDS)) return "home";
  if (has(FINANCE_KEYWORDS)) return "finance";
  if (has(SHOPPING_KEYWORDS)) return "shopping";
  if (has(TRAVEL_KEYWORDS)) return "travel";

  return "general";
}

export function isReminderToday(reminder: Reminder, todayKey = getTodayKey()) {
  return reminder.reminder_date === todayKey;
}

export function isReminderOverdue(reminder: Reminder, now = new Date()) {
  if (reminder.completed) {
    return false;
  }

  const reminderDate = parseReminderDateTime(reminder);
  return reminderDate ? reminderDate.getTime() < now.getTime() : false;
}

export function isReminderUpcoming(reminder: Reminder, now = new Date()) {
  if (reminder.completed) {
    return false;
  }

  const reminderDate = parseReminderDateTime(reminder);
  return reminderDate ? reminderDate.getTime() > now.getTime() : false;
}

function getActivityTime(reminder: Reminder) {
  const candidate = reminder.updated_at || reminder.created_at || reminder.reminder_date;
  const time = candidate ? new Date(candidate).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

function getCompletionRate(reminders: Reminder[]) {
  if (reminders.length === 0) {
    return 0;
  }

  const completed = reminders.filter((reminder) => reminder.completed).length;
  return Math.round((completed / reminders.length) * 100);
}

function generateInsights(reminders: Reminder[], categoryBreakdown: CategoryCount[]) {
  if (reminders.length === 0) {
    return ["Add your first reminder to start building a memory pattern."];
  }

  const insights: string[] = [];
  const completionRate = getCompletionRate(reminders);
  const overdue = reminders.filter((reminder) => isReminderOverdue(reminder));
  const completed = reminders.filter((reminder) => reminder.completed);
  const strongestCategory = [...categoryBreakdown].sort((a, b) => b.count - a.count)[0];

  if (strongestCategory && strongestCategory.count > 0) {
    insights.push(`Most reminders are ${strongestCategory.category} related.`);
  }

  if (overdue.length > 0) {
    const overdueByCategory = overdue.reduce<Record<string, number>>((acc, reminder) => {
      const category = getReminderCategory(reminder);
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    const missedCategory = Object.entries(overdueByCategory).sort((a, b) => b[1] - a[1])[0]?.[0];

    if (missedCategory) {
      insights.push(`You miss ${missedCategory} reminders most often right now.`);
    }
  }

  if (completed.length >= 2) {
    const morningCompletions = completed.filter((reminder) => {
      const activityTime = reminder.updated_at || reminder.created_at;
      if (!activityTime) return false;
      const hour = new Date(activityTime).getHours();
      return hour >= 5 && hour < 12;
    }).length;

    if (morningCompletions >= Math.ceil(completed.length / 2)) {
      insights.push("You usually complete tasks in the morning.");
    }
  }

  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const recent = reminders.filter((reminder) => getActivityTime(reminder) >= now - sevenDays);
  const previous = reminders.filter((reminder) => {
    const time = getActivityTime(reminder);
    return time >= now - sevenDays * 2 && time < now - sevenDays;
  });

  if (recent.length >= 2 && previous.length >= 2) {
    const recentRate = getCompletionRate(recent);
    const previousRate = getCompletionRate(previous);
    const delta = recentRate - previousRate;

    if (delta > 0) {
      insights.push(`Your completion rate improved by ${delta}%.`);
    } else if (delta < 0) {
      insights.push(`Your completion rate dipped by ${Math.abs(delta)}%.`);
    }
  }

  if (completionRate >= 80) {
    insights.push("Your memory score is strong this cycle.");
  } else if (completionRate < 50 && reminders.length >= 3) {
    insights.push("Prioritize a smaller set of urgent reminders today.");
  }

  return insights.slice(0, 4);
}

export function calculateReminderAnalytics(reminders: Reminder[]): ReminderAnalytics {
  const now = new Date();
  const todayKey = getTodayKey(now);
  const totalReminders = reminders.length;
  const completedReminders = reminders.filter((reminder) => reminder.completed).length;
  const pendingReminders = totalReminders - completedReminders;
  const todayReminders = reminders.filter((reminder) => !reminder.completed && isReminderToday(reminder, todayKey)).length;
  const upcomingReminders = reminders.filter((reminder) => isReminderUpcoming(reminder, now)).length;
  const overdueReminders = reminders.filter((reminder) => isReminderOverdue(reminder, now)).length;
  const completionRate = totalReminders === 0 ? 0 : Math.round((completedReminders / totalReminders) * 100);
  const punctualityScore = pendingReminders === 0 ? 100 : Math.round(Math.max(0, 100 - (overdueReminders / pendingReminders) * 100));
  const memoryScore = totalReminders === 0 ? 0 : Math.round(completionRate * 0.7 + punctualityScore * 0.3);
  const geofenceReminders = reminders.filter((reminder) => reminder.latitude != null && reminder.longitude != null).length;

  const categoryMap = reminders.reduce<Record<string, CategoryCount>>((acc, reminder) => {
    const category = getReminderCategory(reminder);

    if (!acc[category]) {
      acc[category] = { category, count: 0, completed: 0, pending: 0 };
    }

    acc[category].count += 1;

    if (reminder.completed) {
      acc[category].completed += 1;
    } else {
      acc[category].pending += 1;
    }

    return acc;
  }, {});

  const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.count - a.count);
  const recentActivity = [...reminders].sort((a, b) => getActivityTime(b) - getActivityTime(a)).slice(0, 6);

  return {
    totalReminders,
    completedReminders,
    pendingReminders,
    todayReminders,
    upcomingReminders,
    overdueReminders,
    memoryScore,
    completionRate,
    geofenceReminders,
    categoryBreakdown,
    recentActivity,
    insights: generateInsights(reminders, categoryBreakdown),
  };
}
