import { useState } from "react";
import { validateProjectText } from "../model/projectRules";
import { useProjectStore } from "../model/ProjectStore";

export function useMilestoneForm(projectId: string, milestoneId?: string) {
  const store = useProjectStore();
  const project = store.projects.find((p) => p.id === projectId);
  const existing = milestoneId ? project?.milestones.find((m) => m.id === milestoneId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [error, setError] = useState<string | null>(null);

  function changeTitle(text: string) {
    setTitle(text);
    setError(null);
  }

  async function save(): Promise<boolean> {
    const problem = validateProjectText(title, "milestone");
    setError(problem);
    if (problem || !project) return false;

    return existing
      ? store.updateMilestone(project.id, existing.id, title.trim())
      : store.addMilestone(project.id, title.trim());
  }

  async function remove(): Promise<boolean> {
    return existing && project ? store.deleteMilestone(project.id, existing.id) : false;
  }

  return {
    isEditing: existing !== undefined,
    projectName: project?.name ?? "",
    title,
    changeTitle,
    error,
    saveError: store.error,
    save,
    remove,
  };
}
