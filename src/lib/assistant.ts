import { calculateReminderAnalytics, getReminderCategory, isReminderOverdue, isReminderToday } from "@/lib/analytics";
import { formatDistance, getNearbyReminders } from "@/lib/geofence";
import type { LocationPoint, Reminder } from "@/types/reminder";

interface AssistantContext {
  currentLocation?: LocationPoint | null;
}

function priorityWeight(priority: string | null | undefined) {
  const value = priority?.toLowerCase();
  if (value === "urgent") return 4;
  if (value === "high") return 3;
  if (value === "medium") return 2;
  if (value === "low") return 1;
  return 1;
}

function formatReminder(reminder: Reminder) {
  const date = reminder.reminder_date ? ` on ${reminder.reminder_date}` : "";
  const time = reminder.reminder_time ? ` at ${reminder.reminder_time}` : "";
  const category = getReminderCategory(reminder);
  const priority = reminder.priority ? `, ${reminder.priority} priority` : "";

  return `- ${reminder.title}${date}${time} (${category}${priority})`;
}

function listReminders(reminders: Reminder[], emptyMessage: string) {
  if (reminders.length === 0) {
    return emptyMessage;
  }

  return reminders.slice(0, 8).map(formatReminder).join("\n");
}

function getPrioritizedReminders(reminders: Reminder[]) {
  return reminders
    .filter((reminder) => !reminder.completed)
    .sort((a, b) => {
      const overdueDelta = Number(isReminderOverdue(b)) - Number(isReminderOverdue(a));
      if (overdueDelta !== 0) return overdueDelta;

      const priorityDelta = priorityWeight(b.priority) - priorityWeight(a.priority);
      if (priorityDelta !== 0) return priorityDelta;

      return (a.reminder_date || "9999-12-31").localeCompare(b.reminder_date || "9999-12-31");
    });
}

export function answerMemoryQuestion(question: string, reminders: Reminder[], context: AssistantContext = {}) {
  const normalized = question.trim().toLowerCase();
  const analytics = calculateReminderAnalytics(reminders);

  if (!normalized) {
    return "Ask me about today's reminders, overdue tasks, nearby reminders, categories, or what to prioritize.";
  }

  if (normalized.includes("today") || normalized.includes("due")) {
    const todayReminders = reminders.filter((reminder) => !reminder.completed && isReminderToday(reminder));
    return `You have ${todayReminders.length} reminders due today.\n${listReminders(todayReminders, "Nothing is due today.")}`;
  }

  if (normalized.includes("pending") || normalized.includes("open") || normalized.includes("active")) {
    const pendingReminders = reminders.filter((reminder) => !reminder.completed);
    return `You have ${pendingReminders.length} pending reminders.\n${listReminders(pendingReminders, "No pending reminders found.")}`;
  }

  if (normalized.includes("overdue") || normalized.includes("late") || normalized.includes("missed")) {
    const overdueReminders = reminders.filter((reminder) => isReminderOverdue(reminder));
    return `You have ${overdueReminders.length} overdue reminders.\n${listReminders(overdueReminders, "No overdue reminders right now.")}`;
  }

  if (normalized.includes("near") || normalized.includes("location") || normalized.includes("around me")) {
    if (!context.currentLocation) {
      return "I need location access to find reminders near you.";
    }

    const nearbyReminders = getNearbyReminders(context.currentLocation, reminders)
      .filter((item) => !item.reminder.completed)
      .slice(0, 5);

    if (nearbyReminders.length === 0) {
      return "I do not see any location-based reminders near your current position.";
    }

    return nearbyReminders
      .map((item) => `- ${item.reminder.title} is ${formatDistance(item.distance)} away`)
      .join("\n");
  }

  if (normalized.includes("prioritize") || normalized.includes("priority") || normalized.includes("important")) {
    const prioritized = getPrioritizedReminders(reminders).slice(0, 5);
    return `Start with these ${prioritized.length} reminders:\n${listReminders(prioritized, "No pending reminders need prioritization.")}`;
  }

  if (normalized.includes("health")) {
    const healthReminders = reminders.filter((reminder) => getReminderCategory(reminder) === "health");
    return `I found ${healthReminders.length} health reminders.\n${listReminders(healthReminders, "No health reminders found.")}`;
  }

  if (normalized.includes("study") || normalized.includes("school") || normalized.includes("education")) {
    const studyReminders = reminders.filter((reminder) => getReminderCategory(reminder) === "study");
    return `I found ${studyReminders.length} study reminders.\n${listReminders(studyReminders, "No study reminders found.")}`;
  }

  if (normalized.includes("insight") || normalized.includes("suggest")) {
    return analytics.insights.join("\n");
  }

  return [
    `Your memory has ${analytics.totalReminders} reminders.`,
    `${analytics.pendingReminders} are pending, ${analytics.completedReminders} are complete, and your memory score is ${analytics.memoryScore}%.`,
    analytics.insights[0] || "You are building a stronger reminder rhythm.",
  ].join("\n");
}
