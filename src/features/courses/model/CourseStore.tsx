import { createContext, useContext, useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import * as CourseDb from "./courseRepository";
import { describeDeleteError } from "./courseRules";
import { Course } from "./types";

export type NewCourse = Omit<Course, "id">;

type CourseStore = {
  courses: Course[];
  error: string | null;
  clearError: () => void;
  addCourse: (data: NewCourse) => Promise<boolean>;
  updateCourse: (id: string, data: NewCourse) => Promise<boolean>;
  deleteCourse: (id: string) => Promise<boolean>;
};

const CourseContext = createContext<CourseStore | null>(null);

const sortByCode = (list: Course[]) => [...list].sort((a, b) => a.code.localeCompare(b.code));

// Loads the courses once; every screen reads them through useCourses().
export function CourseProvider({ children }: { children: React.ReactNode }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    CourseDb.getCourses()
      .then(setCourses)
      .catch((err) => setError(`Could not load your courses. ${toErrorMessage(err)}`));
  }, []);

  async function attempt(
    action: () => Promise<void>,
    whatFailed: string,
    describe: (message: string) => string = (message) => message,
  ): Promise<boolean> {
    try {
      await action();
      setError(null);
      return true;
    } catch (err) {
      setError(`${whatFailed} ${describe(toErrorMessage(err))}`);
      return false;
    }
  }

  async function addCourse(data: NewCourse): Promise<boolean> {
    const course: Course = { ...data, id: `c${Date.now()}` };
    const saved = await attempt(() => CourseDb.addCourse(course), "Could not save the course.");
    if (saved) setCourses((current) => sortByCode([...current, course]));
    return saved;
  }

  async function updateCourse(id: string, data: NewCourse): Promise<boolean> {
    const course: Course = { ...data, id };
    const saved = await attempt(() => CourseDb.updateCourse(course), "Could not update the course.");
    if (saved) setCourses((current) => sortByCode(current.map((c) => (c.id === id ? course : c))));
    return saved;
  }

  async function deleteCourse(id: string): Promise<boolean> {
    const saved = await attempt(
      () => CourseDb.deleteCourse(id),
      "Could not delete the course.",
      describeDeleteError,
    );
    if (saved) setCourses((current) => current.filter((c) => c.id !== id));
    return saved;
  }

  return (
    <CourseContext.Provider
      value={{ courses, error, clearError: () => setError(null), addCourse, updateCourse, deleteCourse }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourseStore() {
  const store = useContext(CourseContext);
  if (!store) {
    throw new Error("useCourseStore must be used inside <CourseProvider>");
  }
  return store;
}
