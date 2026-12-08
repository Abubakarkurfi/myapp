import { getDeadlineStatus, getTaskStats } from "../taskRules";
import { Task } from "../types";

// Fixed "now" so the tests give the same result on any day: 8 Dec 2026, 12:00.
const NOW = new Date(2026, 11, 8, 12, 0);

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: "t1",
    title: "Sample task",
    courseId: "c1",
    dueDate: new Date(2026, 11, 8, 18, 0).toISOString(),
    priority: "medium",
    completed: false,
    reminder: false,
    ...overrides,
  };
}

describe("task deadline rules", () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(NOW);
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  test("classifies a task as overdue, today, upcoming or done", () => {
    const yesterday = new Date(2026, 11, 7, 23, 0).toISOString();
    const tomorrow = new Date(2026, 11, 9, 9, 0).toISOString();

    expect(getDeadlineStatus(makeTask({ dueDate: yesterday }))).toBe("overdue");
    expect(getDeadlineStatus(makeTask({}))).toBe("today");
    expect(getDeadlineStatus(makeTask({ dueDate: tomorrow }))).toBe("upcoming");
    // Finished work is "done" even when its deadline has passed.
    expect(
      getDeadlineStatus(makeTask({ dueDate: yesterday, completed: true })),
    ).toBe("done");
  });

  test("counts total, completed, pending and overdue tasks", () => {
    const yesterday = new Date(2026, 11, 7, 10, 0).toISOString();
    const tasks = [
      makeTask({ id: "a", completed: true }),
      makeTask({ id: "b", dueDate: yesterday }),
      makeTask({ id: "c" }),
    ];

    expect(getTaskStats(tasks)).toEqual({
      total: 3,
      completed: 1,
      pending: 2,
      overdue: 1,
    });
  });
});
