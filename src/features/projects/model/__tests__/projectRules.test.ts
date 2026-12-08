import { getMilestoneStatus, getProjectProgress, validateProjectInput, validateProjectText } from "../projectRules";
import { Project } from "../types";

const project: Project = {
  id: "p1",
  name: "App",
  courseId: "c1",
  milestones: [
    { id: "m1", title: "Design", tasks: [{ id: "a", name: "UML", done: true }, { id: "b", name: "Mockups", done: true }] },
    { id: "m2", title: "Build", tasks: [{ id: "c", name: "Screens", done: true }, { id: "d", name: "Storage", done: false }] },
    { id: "m3", title: "Test", tasks: [{ id: "e", name: "Unit tests", done: false }] },
  ],
};

describe("project rules", () => {
  test("milestone status and project progress come from the ticked tasks", () => {
    expect(getMilestoneStatus(project.milestones[0])).toBe("Complete");
    expect(getMilestoneStatus(project.milestones[1])).toBe("In progress");
    expect(getMilestoneStatus(project.milestones[2])).toBe("Not started");
    expect(getProjectProgress(project)).toBe(60); // 3 of 5 tasks
    expect(getProjectProgress({ ...project, milestones: [] })).toBe(0);
  });

  test("project form needs a name and a course", () => {
    expect(validateProjectInput({ name: "  ", courseId: "" })).toEqual({
      name: "Give your project a name.",
      course: "Pick the course this project belongs to.",
    });
    expect(validateProjectInput({ name: "App", courseId: "c1" })).toEqual({});
  });

  test("milestone and task names must be filled in and not too long", () => {
    expect(validateProjectText("", "task")).toBe("Write the task name first.");
    expect(validateProjectText("x".repeat(81), "milestone")).toContain("under 80");
    expect(validateProjectText("Write report", "task")).toBeNull();
  });
});
