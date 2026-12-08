// Device calendar access. This is the only file that uses expo-calendar.
// We import "expo-calendar/legacy" because the newer object API is not
// available inside Expo Go.
import * as Calendar from "expo-calendar/legacy";
import { buildEventDetails, SyncTask } from "./syncRules";

export type DeviceCalendar = {
  id: string;
  title: string;
  sourceName: string; // for example "Gmail", "iCloud" or "Default"
  color?: string;
};

export async function ensureCalendarPermission(): Promise<boolean> {
  const current = await Calendar.getCalendarPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Calendar.requestCalendarPermissionsAsync()).granted;
}

// Only calendars that accept new events.
export async function listWritableCalendars(): Promise<DeviceCalendar[]> {
  const all = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  return all
    .filter((calendar) => calendar.allowsModifications)
    .map((calendar) => ({
      id: calendar.id,
      title: calendar.title,
      sourceName: calendar.source?.name ?? "Phone",
      color: calendar.color,
    }));
}

export function createEvent(
  calendarId: string,
  task: SyncTask,
  courseName?: string,
): Promise<string> {
  return Calendar.createEventAsync(calendarId, buildEventDetails(task, courseName));
}

export async function updateEvent(
  eventId: string,
  task: SyncTask,
  courseName?: string,
): Promise<void> {
  await Calendar.updateEventAsync(eventId, buildEventDetails(task, courseName));
}

export function deleteEvent(eventId: string): Promise<void> {
  return Calendar.deleteEventAsync(eventId);
}
