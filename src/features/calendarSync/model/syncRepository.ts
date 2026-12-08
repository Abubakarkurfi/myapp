import { dbPromise } from "../../../shared/db";
import { EventLink } from "./syncRules";

export const CALENDAR_SYNC_SCHEMA = `
  CREATE TABLE IF NOT EXISTS calendar_events (
    task_id     TEXT PRIMARY KEY NOT NULL,
    event_id    TEXT NOT NULL,
    calendar_id TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

const CALENDAR_KEY = "sync_calendar_id";

type LinkRow = { task_id: string; event_id: string; calendar_id: string };

// SELECT which task is linked to which calendar event
export async function getLinks(): Promise<Record<string, EventLink>> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<LinkRow>("SELECT * FROM calendar_events");

  const links: Record<string, EventLink> = {};
  for (const row of rows) {
    links[row.task_id] = { eventId: row.event_id, calendarId: row.calendar_id };
  }
  return links;
}

// INSERT (or replace) the link for one task
export async function saveLink(taskId: string, link: EventLink): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    "INSERT OR REPLACE INTO calendar_events (task_id, event_id, calendar_id) VALUES (?, ?, ?)",
    [taskId, link.eventId, link.calendarId],
  );
}

// DELETE the link for one task
export async function removeLink(taskId: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM calendar_events WHERE task_id = ?", [taskId]);
}

export async function getSelectedCalendarId(): Promise<string | null> {
  const db = await dbPromise;
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    [CALENDAR_KEY],
  );
  return row?.value ?? null;
}

export async function saveSelectedCalendarId(calendarId: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
    CALENDAR_KEY,
    calendarId,
  ]);
}
