// Public API of the courses feature. Other features import only from here.
export { useCourses } from "./controllers/useCourses";
export { CourseProvider, useCourseStore } from "./model/CourseStore";
export { COURSES_SCHEMA, seedCourses } from "./model/courseRepository";
export type { Course } from "./model/types";
