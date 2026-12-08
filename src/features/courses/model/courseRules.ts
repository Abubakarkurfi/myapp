import { Course } from "./types";

// Colours a student can pick for a course.
export const COURSE_COLORS = [
  "#6366F1",
  "#F59E0B",
  "#10B981",
  "#EC4899",
  "#0EA5E9",
  "#EF4444",
  "#8B5CF6",
  "#14B8A6",
];

export const MAX_CODE_LENGTH = 12;

export type CourseFormErrors = {
  name?: string;
  code?: string;
};

// otherCourses = every course except the one being edited, to catch duplicates.
export function validateCourseInput(
  input: { name: string; code: string },
  otherCourses: Course[],
): CourseFormErrors {
  const errors: CourseFormErrors = {};
  const code = input.code.trim().toUpperCase();

  if (input.name.trim() === "") {
    errors.name = "Enter the course name, for example Database Systems.";
  }

  if (code === "") {
    errors.code = "Enter the course code, for example CSCI31.";
  } else if (code.length > MAX_CODE_LENGTH) {
    errors.code = `The code can have at most ${MAX_CODE_LENGTH} characters.`;
  } else if (otherCourses.some((course) => course.code.toUpperCase() === code)) {
    errors.code = "You already have a course with this code.";
  }

  return errors;
}

// Turns the raw database error into something a student can act on.
export function describeDeleteError(message: string): string {
  if (message.toUpperCase().includes("FOREIGN KEY")) {
    return "This course still has tasks, study sessions, timetable entries or projects. Delete or move them first.";
  }
  return message;
}
