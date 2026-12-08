// Creates every table (and the example data) the first time the app runs.
import { CALENDAR_SYNC_SCHEMA } from "../features/calendarSync";
import { COURSES_SCHEMA, seedCourses } from "../features/courses";
import { PROJECTS_SCHEMA, seedProjects } from "../features/projects";
import { STUDY_SCHEMA, seedSessions } from "../features/study";
import { TASKS_SCHEMA, seedTasks } from "../features/tasks";
import { TIMETABLE_SCHEMA, seedTimetable } from "../features/timetable";
import { dbPromise } from "../shared/db";

// Each step upgrades the database by one version.
const MIGRATIONS: (() => Promise<void>)[] = [
  // core tables and example data
  async () => {
    const db = await dbPromise;
    await db.execAsync(
      [
        COURSES_SCHEMA,
        TASKS_SCHEMA,
        STUDY_SCHEMA,
        TIMETABLE_SCHEMA,
        PROJECTS_SCHEMA,
      ].join("\n"),
    );
    await seedCourses();
    await seedTasks();
    await seedSessions();
    await seedTimetable();
    await seedProjects();
  },

  // calendar sync (event links and settings)
  async () => {
    const db = await dbPromise;
    await db.execAsync(CALENDAR_SYNC_SCHEMA);
  },
];

export async function setup() {
  const db = await dbPromise;

  // Makes SQLite refuse to delete a course that tasks or sessions still use.
  await db.execAsync("PRAGMA foreign_keys = ON;");

  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const current = row?.user_version ?? 0;
  if (current >= MIGRATIONS.length) return;

  await db.execAsync("PRAGMA journal_mode = WAL;");

  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await MIGRATIONS[version]();
    });
    await db.execAsync(`PRAGMA user_version = ${version + 1};`);
  }
}
