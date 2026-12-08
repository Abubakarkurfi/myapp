import { Milestone, MilestoneStatus, Project } from "./types";

export function getMilestoneStatus(milestone: Milestone): MilestoneStatus {
  const done = milestone.tasks.filter((task) => task.done).length;

  if (milestone.tasks.length > 0 && done === milestone.tasks.length) {
    return "Complete";
  }
  if (done > 0) return "In progress";
  return "Not started";
}

// Percentage (0-100) of all milestone tasks that are done.
export function getProjectProgress(project: Project): number {
  const tasks = project.milestones.flatMap((milestone) => milestone.tasks);
  if (tasks.length === 0) return 0;

  const done = tasks.filter((task) => task.done).length;
  return Math.round((done / tasks.length) * 100);
}

export const STATUS_COLORS: Record<MilestoneStatus, string> = {
  Complete: "#16A34A",
  "In progress": "#F59E0B",
  "Not started": "#9CA3AF",
};

export type ProjectFormErrors = { name?: string; course?: string };

export function validateProjectInput(input: { name: string; courseId: string }): ProjectFormErrors {
  const errors: ProjectFormErrors = {};
  if (input.name.trim() === "") errors.name = "Give your project a name.";
  if (input.courseId === "") errors.course = "Pick the course this project belongs to.";
  return errors;
}

export const MAX_TEXT_LENGTH = 80;

// Used for milestone titles and milestone task names. Returns an error or null.
export function validateProjectText(text: string, what: "milestone" | "task"): string | null {
  const trimmed = text.trim();
  if (trimmed === "") return `Write the ${what} name first.`;
  if (trimmed.length > MAX_TEXT_LENGTH) {
    return `Keep the ${what} name under ${MAX_TEXT_LENGTH} characters.`;
  }
  return null;
}
