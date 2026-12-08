import { useCourses } from "../../courses";
import { getDeadlineStatus, useTaskStore } from "../../tasks";
import { getNextStepText, getProgress } from "../model/statisticsRules";

export function useStatistics() {
  const { tasks, toggleTask } = useTaskStore();
  const courses = useCourses();

  const stats = getProgress(tasks);

  const rows = tasks.map((task) => ({
    task,
    courseName: courses.find((course) => course.id === task.courseId)?.name,
    overdue: getDeadlineStatus(task) === "overdue",
  }));

  return {
    stats,
    rows,
    nextStepText: getNextStepText(stats.pending),
    toggleTask,
  };
}
