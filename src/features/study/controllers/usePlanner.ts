import { useCourses } from "../../courses";
import { formatDuration } from "../model/studyRules";
import { useStudySessions } from "./useStudySessions";

export function usePlanner() {
  const sessions = useStudySessions();
  const courses = useCourses();

  const items = sessions.map((session) => ({
    session,
    course: courses.find((course) => course.id === session.courseId),
    durationText: formatDuration(session.durationMin),
  }));

  return { items };
}
