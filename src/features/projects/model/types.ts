export type MilestoneTask = {
  id: string;
  name: string;
  done: boolean;
};

export type Milestone = {
  id: string;
  title: string;
  tasks: MilestoneTask[];
};

export type Project = {
  id: string;
  name: string;
  courseId: string;
  milestones: Milestone[];
};

export type MilestoneStatus = "Complete" | "In progress" | "Not started";
