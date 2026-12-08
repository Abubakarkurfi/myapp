import { createContext, useContext, useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import * as ProjectDb from "./projectRepository";
import { Milestone, Project } from "./types";

type ProjectStore = {
  projects: Project[];
  error: string | null;
  clearError: () => void;
  addProject: (data: { name: string; courseId: string }) => Promise<string | null>;
  updateProject: (id: string, data: { name: string; courseId: string }) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  addMilestone: (projectId: string, title: string) => Promise<boolean>;
  updateMilestone: (projectId: string, milestoneId: string, title: string) => Promise<boolean>;
  deleteMilestone: (projectId: string, milestoneId: string) => Promise<boolean>;
  addMilestoneTask: (projectId: string, milestoneId: string, name: string) => Promise<boolean>;
  toggleMilestoneTask: (projectId: string, milestoneId: string, taskId: string) => Promise<boolean>;
  deleteMilestoneTask: (projectId: string, milestoneId: string, taskId: string) => Promise<boolean>;
};

const ProjectContext = createContext<ProjectStore | null>(null);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ProjectDb.getProjects()
      .then(setProjects)
      .catch((err) => setError(`Could not load your projects. ${toErrorMessage(err)}`));
  }, []);

  // Database first; the screen changes only if the write worked.
  async function attempt(action: () => Promise<void>, whatFailed: string): Promise<boolean> {
    try {
      await action();
      setError(null);
      return true;
    } catch (err) {
      setError(`${whatFailed} ${toErrorMessage(err)}`);
      return false;
    }
  }

  // Changes the milestones of one project in the screen state.
  function changeMilestones(projectId: string, change: (list: Milestone[]) => Milestone[]) {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId ? { ...project, milestones: change(project.milestones) } : project,
      ),
    );
  }

  async function addProject(data: { name: string; courseId: string }): Promise<string | null> {
    const project: Project = { id: `p${Date.now()}`, ...data, milestones: [] };
    const saved = await attempt(() => ProjectDb.addProject(project), "Could not save the project.");
    if (!saved) return null;
    setProjects((current) => [...current, project]);
    return project.id;
  }

  async function updateProject(id: string, data: { name: string; courseId: string }) {
    const existing = projects.find((project) => project.id === id);
    if (!existing) return false;

    const updated = { ...existing, ...data };
    const saved = await attempt(() => ProjectDb.updateProject(updated), "Could not update the project.");
    if (saved) setProjects((current) => current.map((p) => (p.id === id ? updated : p)));
    return saved;
  }

  async function deleteProject(id: string) {
    const saved = await attempt(() => ProjectDb.deleteProject(id), "Could not delete the project.");
    if (saved) setProjects((current) => current.filter((p) => p.id !== id));
    return saved;
  }

  async function addMilestone(projectId: string, title: string) {
    const milestone: Milestone = { id: `m${Date.now()}`, title, tasks: [] };
    const saved = await attempt(
      () => ProjectDb.addMilestone(projectId, milestone),
      "Could not save the milestone.",
    );
    if (saved) changeMilestones(projectId, (list) => [...list, milestone]);
    return saved;
  }

  async function updateMilestone(projectId: string, milestoneId: string, title: string) {
    const saved = await attempt(
      () => ProjectDb.updateMilestone(milestoneId, title),
      "Could not update the milestone.",
    );
    if (saved) {
      changeMilestones(projectId, (list) => list.map((m) => (m.id === milestoneId ? { ...m, title } : m)));
    }
    return saved;
  }

  async function deleteMilestone(projectId: string, milestoneId: string) {
    const saved = await attempt(
      () => ProjectDb.deleteMilestone(milestoneId),
      "Could not delete the milestone.",
    );
    if (saved) changeMilestones(projectId, (list) => list.filter((m) => m.id !== milestoneId));
    return saved;
  }

  async function addMilestoneTask(projectId: string, milestoneId: string, name: string) {
    const task = { id: `k${Date.now()}`, name, done: false };
    const saved = await attempt(
      () => ProjectDb.addMilestoneTask(milestoneId, task),
      "Could not save the task.",
    );
    if (saved) {
      changeMilestones(projectId, (list) =>
        list.map((m) => (m.id === milestoneId ? { ...m, tasks: [...m.tasks, task] } : m)),
      );
    }
    return saved;
  }

  async function toggleMilestoneTask(projectId: string, milestoneId: string, taskId: string) {
    const saved = await attempt(
      () => ProjectDb.toggleMilestoneTask(taskId),
      "Could not save your change.",
    );
    if (saved) {
      changeMilestones(projectId, (list) =>
        list.map((m) =>
          m.id !== milestoneId
            ? m
            : { ...m, tasks: m.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) },
        ),
      );
    }
    return saved;
  }

  async function deleteMilestoneTask(projectId: string, milestoneId: string, taskId: string) {
    const saved = await attempt(
      () => ProjectDb.deleteMilestoneTask(taskId),
      "Could not delete the task.",
    );
    if (saved) {
      changeMilestones(projectId, (list) =>
        list.map((m) =>
          m.id === milestoneId ? { ...m, tasks: m.tasks.filter((t) => t.id !== taskId) } : m,
        ),
      );
    }
    return saved;
  }

  return (
    <ProjectContext.Provider
      value={{
        projects,
        error,
        clearError: () => setError(null),
        addProject,
        updateProject,
        deleteProject,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        addMilestoneTask,
        toggleMilestoneTask,
        deleteMilestoneTask,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectStore() {
  const store = useContext(ProjectContext);
  if (!store) {
    throw new Error("useProjectStore must be used inside <ProjectProvider>");
  }
  return store;
}
