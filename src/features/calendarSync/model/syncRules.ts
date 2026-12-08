// Pure rules for calendar sync, no phone or database needed (easy to unit test).
export type SyncTask = {
  id: string;
  title: string;
  notes?: string;
  dueDate: string;
  completed: boolean;
};

export type EventLink = { eventId: string; calendarId: string };

export type SyncPlan<T extends SyncTask = SyncTask> = {
  toCreate: T[];
  toUpdate: T[];
  toRemove: { taskId: string; link: EventLink }[];
  skipped: number;
};

export type SyncResult = {
  created: number;
  updated: number;
  removed: number;
  skipped: number;
  failed: number;
  firstError?: string;
};

export const EVENT_LENGTH_MINUTES = 30;
export const ALARM_MINUTES_BEFORE = 60;

// Decides what to do for each task. Completed or deleted tasks lose their
// calendar event. Tasks that are already overdue are skipped.
export function planSync<T extends SyncTask>(
  tasks: T[],
  links: Record<string, EventLink>,
  now: Date = new Date(),
): SyncPlan<T> {
  const plan: SyncPlan<T> = {
    toCreate: [],
    toUpdate: [],
    toRemove: [],
    skipped: 0,
  };
  const taskIds = new Set(tasks.map((task) => task.id));

  for (const task of tasks) {
    const link = links[task.id];
    const overdue = new Date(task.dueDate).getTime() < now.getTime();

    if (task.completed) {
      if (link) plan.toRemove.push({ taskId: task.id, link });
    } else if (overdue) {
      if (!link) plan.skipped += 1;
    } else if (link) {
      plan.toUpdate.push(task);
    } else {
      plan.toCreate.push(task);
    }
  }

  for (const [taskId, link] of Object.entries(links)) {
    if (!taskIds.has(taskId)) plan.toRemove.push({ taskId, link });
  }

  return plan;
}

// What the calendar event looks like for a task.
export function buildEventDetails(task: SyncTask, courseName?: string) {
  const start = new Date(task.dueDate);
  const end = new Date(start.getTime() + EVENT_LENGTH_MINUTES * 60 * 1000);
  const notes = [courseName, task.notes].filter(Boolean).join("\n");

  return {
    title: `Due: ${task.title}`,
    startDate: start,
    endDate: end,
    notes,
    alarms: [{ relativeOffset: -ALARM_MINUTES_BEFORE }],
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export function buildSyncMessage(result: SyncResult): string {
  const parts: string[] = [];
  if (result.created) parts.push(`${result.created} added`);
  if (result.updated) parts.push(`${result.updated} updated`);
  if (result.removed) parts.push(`${result.removed} removed`);
  if (result.skipped) parts.push(`${result.skipped} overdue skipped`);

  const done =
    parts.length > 0 ? parts.join(", ") : "Everything was already up to date";
  if (result.failed === 0) return `Sync finished: ${done}.`;
  return `Sync finished with problems: ${done}, ${result.failed} failed. ${result.firstError ?? ""}`.trim();
}
