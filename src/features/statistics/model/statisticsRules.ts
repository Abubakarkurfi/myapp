import { Task, getTaskStats } from "../../tasks";

// Overall numbers plus the completion percentage (0-100).
export function getProgress(tasks: Task[]) {
  const stats = getTaskStats(tasks);
  const percentage =
    stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  return { ...stats, percentage };
}

export function getNextStepText(pending: number): string {
  if (pending === 0) {
    return "Amazing work! You have completed all your tasks.";
  }
  return `You have ${pending} pending task${pending === 1 ? "" : "s"}. Choose one and make progress today.`;
}
