import { useState } from "react";
import { useCourses } from "../../courses";
import { getMilestoneStatus, getProjectProgress, validateProjectText } from "../model/projectRules";
import { useProjectStore } from "../model/ProjectStore";

export function useProjects() {
  const store = useProjectStore();
  const courses = useCourses();
  const [chosenId, setSelectedId] = useState<string | undefined>(undefined);

  // The first project is selected until the student taps another one.
  const selected = store.projects.find((p) => p.id === chosenId) ?? store.projects[0];

  const cards = store.projects.map((project) => ({
    project,
    course: courses.find((course) => course.id === project.courseId),
    progress: getProjectProgress(project),
  }));

  const milestones = (selected?.milestones ?? []).map((milestone) => ({
    milestone,
    status: getMilestoneStatus(milestone),
  }));

  // Returns an error message to show under the input, or null when it worked.
  async function addTask(milestoneId: string, name: string): Promise<string | null> {
    const problem = validateProjectText(name, "task");
    if (problem || !selected) return problem;
    const saved = await store.addMilestoneTask(selected.id, milestoneId, name.trim());
    return saved ? null : "Could not save the task.";
  }

  return {
    cards,
    selected,
    milestones,
    error: store.error,
    setSelectedId,
    addTask,
    toggleTask: (milestoneId: string, taskId: string) =>
      selected ? store.toggleMilestoneTask(selected.id, milestoneId, taskId) : Promise.resolve(false),
    deleteTask: (milestoneId: string, taskId: string) =>
      selected ? store.deleteMilestoneTask(selected.id, milestoneId, taskId) : Promise.resolve(false),
  };
}
