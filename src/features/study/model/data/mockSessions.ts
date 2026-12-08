import { daysFromNow } from "../../../../shared/utils/date";
import { StudySession } from "../types";

export const SESSIONS: StudySession[] = [
  {
    id: "s1",
    subject: "Normalization practice",
    courseId: "c2",
    startsAt: daysFromNow(0, 16, 0),
    durationMin: 45,
  },
  {
    id: "s2",
    subject: "Graph theory problems",
    courseId: "c4",
    startsAt: daysFromNow(0, 19, 30),
    durationMin: 60,
  },
  {
    id: "s3",
    subject: "Prototype review",
    courseId: "c1",
    startsAt: daysFromNow(1, 18, 0),
    durationMin: 90,
  },
  {
    id: "s4",
    subject: "UML revision",
    courseId: "c3",
    startsAt: daysFromNow(2, 10, 0),
    durationMin: 60,
  },
];
