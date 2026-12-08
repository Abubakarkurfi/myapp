import { dbPromise } from "../../../shared/db";
import { SESSIONS } from "./data/mockSessions";
import { StudySession } from "./types";

export const STUDY_SCHEMA = `
  CREATE TABLE IF NOT EXISTS study_sessions (
    id           TEXT PRIMARY KEY NOT NULL,
    subject      TEXT NOT NULL,
    course_id    TEXT NOT NULL REFERENCES courses(id),
    starts_at    TEXT NOT NULL,
    duration_min INTEGER NOT NULL
  );
`;

// A row as SQLite returns it
type SessionRow = {
  id: string;
  subject: string;
  course_id: string;
  starts_at: string;
  duration_min: number;
};

// Row from the database -> StudySession used by the app
function toSession(row: SessionRow): StudySession {
  return {
    id: row.id,
    subject: row.subject,
    courseId: row.course_id,
    startsAt: row.starts_at,
    durationMin: row.duration_min,
  };
}

// 1. SELECT every study session
export async function getSessions(): Promise<StudySession[]> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<SessionRow>("SELECT * FROM study_sessions");
  return rows.map(toSession);
}

// 2. INSERT one session
export async function addSession(session: StudySession): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    "INSERT INTO study_sessions (id, subject, course_id, starts_at, duration_min) VALUES (?, ?, ?, ?, ?)",
    [session.id, session.subject, session.courseId, session.startsAt, session.durationMin],
  );
}

// 3. UPDATE one session
export async function updateSession(session: StudySession): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    "UPDATE study_sessions SET subject = ?, course_id = ?, starts_at = ?, duration_min = ? WHERE id = ?",
    [session.subject, session.courseId, session.startsAt, session.durationMin, session.id],
  );
}

// 4. DELETE one session by its id
export async function deleteSession(id: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM study_sessions WHERE id = ?", [id]);
}

// Example data, inserted once on the first launch
export async function seedSessions(): Promise<void> {
  for (const session of SESSIONS) {
    await addSession(session);
  }
}
