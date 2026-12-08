import { dbPromise } from "../../../shared/db";
import { TIMETABLE } from "./data/mockTimetable";
import { EntryType, TimetableEntry } from "./types";

export const TIMETABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS timetable_entries (
    id         TEXT PRIMARY KEY NOT NULL,
    title      TEXT NOT NULL,
    type       TEXT NOT NULL,
    course_id  TEXT REFERENCES courses(id),
    day        INTEGER NOT NULL,
    start_hour INTEGER NOT NULL,
    end_hour   INTEGER NOT NULL
  );
`;

type EntryRow = {
  id: string;
  title: string;
  type: EntryType;
  course_id: string | null;
  day: number;
  start_hour: number;
  end_hour: number;
};

// SELECT every timetable entry
export async function getEntries(): Promise<TimetableEntry[]> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<EntryRow>(
    "SELECT * FROM timetable_entries ORDER BY day, start_hour",
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    type: row.type,
    courseId: row.course_id ?? undefined,
    day: row.day,
    startHour: row.start_hour,
    endHour: row.end_hour,
  }));
}

export async function seedTimetable(): Promise<void> {
  const db = await dbPromise;
  for (const e of TIMETABLE) {
    await db.runAsync(
      `INSERT INTO timetable_entries (id, title, type, course_id, day, start_hour, end_hour)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [e.id, e.title, e.type, e.courseId ?? null, e.day, e.startHour, e.endHour],
    );
  }
}
