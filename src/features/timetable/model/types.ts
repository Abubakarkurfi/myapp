export type EntryType = "Lecture" | "Tutorial" | "Lab" | "Other";

export type TimetableEntry = {
  id: string;
  title: string;
  type: EntryType;
  courseId?: string; // "Other" entries (e.g. a study group) have no course
  day: number; // 0 = Monday ... 4 = Friday
  startHour: number; // 24h clock
  endHour: number;
};
