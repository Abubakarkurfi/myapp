import { dbPromise } from "../../../shared/db";
import { MOCK_TASKS } from "./data/mockTasks";
import { Priority, Task } from "./types";

// Table: completed and reminder are 0 or 1 (SQLite has no true/false)
export const TASKS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS tasks (
    id        TEXT PRIMARY KEY NOT NULL,
    title     TEXT NOT NULL,
    notes     TEXT,
    course_id TEXT NOT NULL REFERENCES courses(id),
    due_date  TEXT NOT NULL,
    priority  TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    reminder  INTEGER NOT NULL DEFAULT 0
  );
`;

// A row as SQLite returns it
type TaskRow = {
  id: string;
  title: string;
  notes: string | null;
  course_id: string;
  due_date: string;
  priority: Priority;
  completed: number;
  reminder: number;
};

// Row from the database -> Task used by the app
function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    notes: row.notes ?? undefined,
    courseId: row.course_id,
    dueDate: row.due_date,
    priority: row.priority,
    completed: row.completed === 1,
    reminder: row.reminder === 1,
  };
}

// 1. SELECT every task
export async function getTasks(): Promise<Task[]> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<TaskRow>("SELECT * FROM tasks");
  return rows.map(toTask);
}

// 2. INSERT one task
export async function addTask(task: Task): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    "INSERT INTO tasks (id, title, notes, course_id, due_date, priority, completed, reminder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      task.id,
      task.title,
      task.notes ?? null,
      task.courseId,
      task.dueDate,
      task.priority,
      task.completed ? 1 : 0,
      task.reminder ? 1 : 0,
    ],
  );
}

// 3. UPDATE every field of one task
export async function updateTask(task: Task): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    "UPDATE tasks SET title = ?, notes = ?, course_id = ?, due_date = ?, priority = ?, completed = ?, reminder = ? WHERE id = ?",
    [
      task.title,
      task.notes ?? null,
      task.courseId,
      task.dueDate,
      task.priority,
      task.completed ? 1 : 0,
      task.reminder ? 1 : 0,
      task.id,
    ],
  );
}

// 4. UPDATE one task: completed becomes 1 when it was 0, and 0 when it was 1
export async function toggleTask(id: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("UPDATE tasks SET completed = 1 - completed WHERE id = ?", [id]);
}

// 5. DELETE one task by its id
export async function deleteTask(id: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM tasks WHERE id = ?", [id]);
}

// Example data, inserted once on the first launch
export async function seedTasks(): Promise<void> {
  for (const task of MOCK_TASKS) {
    await addTask(task);
  }
}
