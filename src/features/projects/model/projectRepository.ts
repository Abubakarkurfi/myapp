import { dbPromise } from "../../../shared/db";
import { PROJECTS } from "./data/mockProjects";
import { Project } from "./types";

export const PROJECTS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS projects (
    id        TEXT PRIMARY KEY NOT NULL,
    name      TEXT NOT NULL,
    course_id TEXT NOT NULL REFERENCES courses(id)
  );
  CREATE TABLE IF NOT EXISTS milestones (
    id         TEXT PRIMARY KEY NOT NULL,
    project_id TEXT NOT NULL REFERENCES projects(id),
    title      TEXT NOT NULL,
    position   INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS milestone_tasks (
    id           TEXT PRIMARY KEY NOT NULL,
    milestone_id TEXT NOT NULL REFERENCES milestones(id),
    name         TEXT NOT NULL,
    done         INTEGER NOT NULL DEFAULT 0,
    position     INTEGER NOT NULL
  );
`;

type ProjectRow = { id: string; name: string; course_id: string };
type MilestoneRow = { id: string; project_id: string; title: string };
type TaskRow = { id: string; milestone_id: string; name: string; done: number };

// SELECT every project with its milestones and milestone tasks
export async function getProjects(): Promise<Project[]> {
  const db = await dbPromise;
  const projects = await db.getAllAsync<ProjectRow>("SELECT * FROM projects ORDER BY name");
  const milestones = await db.getAllAsync<MilestoneRow>("SELECT * FROM milestones ORDER BY position");
  const tasks = await db.getAllAsync<TaskRow>("SELECT * FROM milestone_tasks ORDER BY position");

  return projects.map((p) => ({
    id: p.id,
    name: p.name,
    courseId: p.course_id,
    milestones: milestones
      .filter((m) => m.project_id === p.id)
      .map((m) => ({
        id: m.id,
        title: m.title,
        tasks: tasks
          .filter((t) => t.milestone_id === m.id)
          .map((t) => ({ id: t.id, name: t.name, done: t.done === 1 })),
      })),
  }));
}

// UPDATE one milestone task: done becomes 1 when it was 0, and 0 when it was 1
export async function toggleMilestoneTask(taskId: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("UPDATE milestone_tasks SET done = 1 - done WHERE id = ?", [taskId]);
}

// INSERT one project
export async function addProject(project: Project): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("INSERT INTO projects (id, name, course_id) VALUES (?, ?, ?)", [
    project.id,
    project.name,
    project.courseId,
  ]);
}

// UPDATE the name and course of one project
export async function updateProject(project: Project): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("UPDATE projects SET name = ?, course_id = ? WHERE id = ?", [
    project.name,
    project.courseId,
    project.id,
  ]);
}

// DELETE one project together with its milestones and their tasks
export async function deleteProject(id: string): Promise<void> {
  const db = await dbPromise;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "DELETE FROM milestone_tasks WHERE milestone_id IN (SELECT id FROM milestones WHERE project_id = ?)",
      [id],
    );
    await db.runAsync("DELETE FROM milestones WHERE project_id = ?", [id]);
    await db.runAsync("DELETE FROM projects WHERE id = ?", [id]);
  });
}

// INSERT one milestone at the end of its project
export async function addMilestone(projectId: string, milestone: { id: string; title: string }): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    `INSERT INTO milestones (id, project_id, title, position)
     VALUES (?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM milestones WHERE project_id = ?))`,
    [milestone.id, projectId, milestone.title, projectId],
  );
}

// UPDATE the title of one milestone
export async function updateMilestone(id: string, title: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("UPDATE milestones SET title = ? WHERE id = ?", [title, id]);
}

// DELETE one milestone together with its tasks
export async function deleteMilestone(id: string): Promise<void> {
  const db = await dbPromise;
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM milestone_tasks WHERE milestone_id = ?", [id]);
    await db.runAsync("DELETE FROM milestones WHERE id = ?", [id]);
  });
}

// INSERT one task at the end of its milestone
export async function addMilestoneTask(milestoneId: string, task: { id: string; name: string }): Promise<void> {
  const db = await dbPromise;
  await db.runAsync(
    `INSERT INTO milestone_tasks (id, milestone_id, name, done, position)
     VALUES (?, ?, ?, 0, (SELECT COALESCE(MAX(position), -1) + 1 FROM milestone_tasks WHERE milestone_id = ?))`,
    [task.id, milestoneId, task.name, milestoneId],
  );
}

// DELETE one milestone task by its id
export async function deleteMilestoneTask(id: string): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("DELETE FROM milestone_tasks WHERE id = ?", [id]);
}

export async function seedProjects(): Promise<void> {
  const db = await dbPromise;
  for (const p of PROJECTS) {
    await db.runAsync("INSERT INTO projects (id, name, course_id) VALUES (?, ?, ?)", [
      p.id,
      p.name,
      p.courseId,
    ]);
    for (const [mi, m] of p.milestones.entries()) {
      await db.runAsync(
        "INSERT INTO milestones (id, project_id, title, position) VALUES (?, ?, ?, ?)",
        [m.id, p.id, m.title, mi],
      );
      for (const [ti, t] of m.tasks.entries()) {
        await db.runAsync(
          "INSERT INTO milestone_tasks (id, milestone_id, name, done, position) VALUES (?, ?, ?, ?, ?)",
          [t.id, m.id, t.name, t.done ? 1 : 0, ti],
        );
      }
    }
  }
}
