import type { LocationPoint, Reminder } from "@/types/reminder";

const EARTH_RADIUS_METERS = 6371000;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function calculateDistanceMeters(origin: LocationPoint, destination: LocationPoint) {
  const deltaLatitude = toRadians(destination.latitude - origin.latitude);
  const deltaLongitude = toRadians(destination.longitude - origin.longitude);
  const originLatitude = toRadians(origin.latitude);
  const destinationLatitude = toRadians(destination.latitude);

  const haversine =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(deltaLongitude / 2) ** 2;

  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function getReminderPoint(reminder: Reminder): LocationPoint | null {
  if (typeof reminder.latitude !== "number" || typeof reminder.longitude !== "number") {
    return null;
  }

  return {
    latitude: reminder.latitude,
    longitude: reminder.longitude,
  };
}

export function getReminderRadius(reminder: Reminder) {
  return Math.max(25, reminder.radius || 150);
}

export function isInsideReminderRadius(currentLocation: LocationPoint, reminder: Reminder) {
  const reminderPoint = getReminderPoint(reminder);

  if (!reminderPoint || reminder.completed) {
    return false;
  }

  return calculateDistanceMeters(currentLocation, reminderPoint) <= getReminderRadius(reminder);
}

export function getNearbyReminders(currentLocation: LocationPoint, reminders: Reminder[]) {
  return reminders
    .map((reminder) => {
      const reminderPoint = getReminderPoint(reminder);
      const distance = reminderPoint ? calculateDistanceMeters(currentLocation, reminderPoint) : Number.POSITIVE_INFINITY;

      return {
        reminder,
        distance,
        insideRadius: reminderPoint ? distance <= getReminderRadius(reminder) : false,
      };
    })
    .filter((item) => Number.isFinite(item.distance))
    .sort((a, b) => a.distance - b.distance);
}

export function formatDistance(distanceMeters: number) {
  if (distanceMeters >= 1000) {
    return `${(distanceMeters / 1000).toFixed(1)} km`;
  }

  return `${Math.round(distanceMeters)} m`;
}
