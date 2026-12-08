import { dbPromise } from "../../../shared/db";
import { COURSES } from "./data/mockCourses";
import { Course } from "./types";

export const COURSES_SCHEMA = `
  CREATE TABLE IF NOT EXISTS courses (
    id    TEXT PRIMARY KEY NOT NULL,
    name  TEXT NOT NULL,
    code  TEXT NOT NULL,
    color TEXT NOT NULL
  );
`;

// 1. SELECT every course
export async function getCourses(): Promise<Course[]> {
  const db = await dbPromise;
  return db.getAllAsync<Course>("SELECT id, name, code, color FROM courses ORDER BY code");
}

// 2. INSERT one course
export async function addCourse(course: Course): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("INSERT INTO courses (id, name, code, color) VALUES (?, ?, ?, ?)", [
    course.id,
    course.name,
    course.code,
    course.color,
  ]);
}

// 3. UPDATE one course
export async function updateCourse(course: Course): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("UPDATE courses SET name = ?, code = ?, color = ? WHERE id = ?", [
    course.name,
    course.code,
    course.color,
    course.id,
  ]);
}

// 4. DELETE one course by its id. The database refuses (FOREIGN KEY error)
//    while tasks, sessions, timetable entries or projects still use it.
export async function deleteCourse(id: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM courses WHERE id = ?", [id]);
}

// Runs once, on the first launch, so the app starts with example courses.
export async function seedCourses(): Promise<void> {
  for (const course of COURSES) {
    await addCourse(course);
  }
}
