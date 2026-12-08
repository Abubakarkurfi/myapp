import { useCourseStore } from "../model/CourseStore";
import { Course } from "../model/types";

// Read-only list, used by every feature that shows course names or colours.
export function useCourses(): Course[] {
  return useCourseStore().courses;
}
