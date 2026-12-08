import { Project } from "../types";

export const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "CampusFlow Mobile App",
    courseId: "c1",
    milestones: [
      {
        id: "m1",
        title: "Research & design",
        tasks: [
          { id: "k1", name: "Write requirements", done: true },
          { id: "k2", name: "Draw UML diagrams", done: true },
        ],
      },
      {
        id: "m2",
        title: "Build the app",
        tasks: [
          { id: "k3", name: "Build the screens", done: true },
          { id: "k4", name: "Add local storage", done: false },
          { id: "k5", name: "Connect Google Calendar", done: false },
        ],
      },
      {
        id: "m3",
        title: "Test and report",
        tasks: [
          { id: "k6", name: "Write unit tests", done: false },
          { id: "k7", name: "Finish Phase 2 report", done: false },
        ],
      },
    ],
  },
  {
    id: "p2",
    name: "Library Database Schema",
    courseId: "c2",
    milestones: [
      {
        id: "m4",
        title: "Design the schema",
        tasks: [
          { id: "k8", name: "Draw ER diagram", done: true },
          { id: "k9", name: "Normalize to 3NF", done: false },
        ],
      },
      {
        id: "m5",
        title: "Write the queries",
        tasks: [
          { id: "k10", name: "Create tables", done: false },
          { id: "k11", name: "Sample queries", done: false },
        ],
      },
    ],
  },
];
