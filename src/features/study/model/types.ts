export type StudySession = {
  id: string;
  subject: string;
  courseId: string;
  startsAt: string; // ISO date-time
  durationMin: number;
};
