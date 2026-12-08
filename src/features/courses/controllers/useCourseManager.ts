import { useCourseStore } from "../model/CourseStore";

export function useCourseManager() {
  const { courses, error, clearError } = useCourseStore();
  return { courses, error, clearError };
}
