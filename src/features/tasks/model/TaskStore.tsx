import { createContext, useContext, useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import { cancelTaskReminder, scheduleTaskReminder } from "../../reminders";
import * as TaskDb from "./taskRepository";
import { NewTask, Task } from "./types";

type TaskStore = {
  tasks: Task[];
  error: string | null;
  clearError: () => void;
  addTask: (data: NewTask) => Promise<boolean>;
  updateTask: (id: string, changes: Partial<Task>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  toggleTask: (id: string) => Promise<boolean>;
};

const TaskContext = createContext<TaskStore | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    TaskDb.getTasks()
      .then(setTasks)
      .catch((err) =>
        setError(`Could not load your tasks. ${toErrorMessage(err)}`),
      );
  }, []);

  // Writes to the database first. The screen state only changes when the
  // write worked, so what you see is always what is saved.
  async function attempt(
    action: () => Promise<void>,
    whatFailed: string,
  ): Promise<boolean> {
    try {
      await action();
      setError(null);
      return true;
    } catch (err) {
      setError(`${whatFailed} ${toErrorMessage(err)}`);
      return false;
    }
  }

  // If it fails the task is still saved, and we tell the student what went wrong.
  function syncReminder(task: Task) {
    const wanted = task.reminder && !task.completed;
    const work = wanted
      ? scheduleTaskReminder(task).then((scheduled) => {
          if (!scheduled) {
            setError(
              "Task saved, but no reminder was set because it is due in less than an hour (or already past).",
            );
          }
        })
      : cancelTaskReminder(task.id);
    work.catch((err) =>
      setError(
        `Task saved, but its reminder was not updated. ${toErrorMessage(err)}`,
      ),
    );
  }

  async function addTask(data: NewTask): Promise<boolean> {
    const newTask: Task = {
      ...data,
      id: Date.now().toString(),
      completed: false,
    };
    const saved = await attempt(
      () => TaskDb.addTask(newTask),
      "Could not save the task.",
    );
    if (saved) {
      setTasks((current) => [newTask, ...current]);
      syncReminder(newTask);
    }
    return saved;
  }

  async function updateTask(
    id: string,
    changes: Partial<Task>,
  ): Promise<boolean> {
    const existing = tasks.find((task) => task.id === id);
    if (!existing) return false;

    const updated = { ...existing, ...changes };
    const saved = await attempt(
      () => TaskDb.updateTask(updated),
      "Could not update the task.",
    );
    if (saved) {
      setTasks((current) =>
        current.map((task) => (task.id === id ? updated : task)),
      );
      syncReminder(updated);
    }
    return saved;
  }

  async function toggleTask(id: string): Promise<boolean> {
    const existing = tasks.find((task) => task.id === id);
    if (!existing) return false;

    const saved = await attempt(
      () => TaskDb.toggleTask(id),
      "Could not update the task.",
    );
    if (saved) {
      const toggled = { ...existing, completed: !existing.completed };
      setTasks((current) =>
        current.map((task) => (task.id === id ? toggled : task)),
      );
      syncReminder(toggled);
    }
    return saved;
  }

  async function deleteTask(id: string): Promise<boolean> {
    const saved = await attempt(
      () => TaskDb.deleteTask(id),
      "Could not delete the task.",
    );
    if (saved) {
      setTasks((current) => current.filter((task) => task.id !== id));
      cancelTaskReminder(id).catch(() => {});
    }
    return saved;
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        error,
        clearError: () => setError(null),
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskStore() {
  const store = useContext(TaskContext);
  if (!store) {
    throw new Error("useTaskStore must be used inside <TaskProvider>");
  }
  return store;
}
