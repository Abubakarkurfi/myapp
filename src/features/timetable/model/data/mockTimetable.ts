import { TimetableEntry } from "../types";

export const TIMETABLE: TimetableEntry[] = [
  { id: "e1", title: "Mobile App Dev", type: "Lecture", courseId: "c1", day: 0, startHour: 8, endHour: 10 },
  { id: "e2", title: "Mobile App Dev", type: "Lecture", courseId: "c1", day: 1, startHour: 8, endHour: 10 },
  { id: "e3", title: "Database Systems", type: "Lecture", courseId: "c2", day: 1, startHour: 10, endHour: 12 },
  { id: "e4", title: "Database Systems", type: "Tutorial", courseId: "c2", day: 2, startHour: 8, endHour: 9 },
  { id: "e5", title: "Discrete Maths", type: "Tutorial", courseId: "c4", day: 2, startHour: 13, endHour: 14 },
  { id: "e6", title: "Mobile App Dev", type: "Lab", courseId: "c1", day: 3, startHour: 11, endHour: 13 },
  { id: "e7", title: "Study Group", type: "Other", day: 4, startHour: 9, endHour: 11 },
];
