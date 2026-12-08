import { StudySession } from "./types";

export function sortByStart(sessions: StudySession[]): StudySession[] {
  return [...sessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

// 90 -> "1 h 30 min", 60 -> "1 h", 45 -> "45 min"
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

export const MIN_DURATION = 5;
export const MAX_DURATION = 480;

export type SessionFormErrors = {
  subject?: string;
  course?: string;
  duration?: string;
};

// durationText is what the student typed, so it can be anything.
export function validateSessionInput(input: {
  subject: string;
  courseId: string;
  durationText: string;
}): SessionFormErrors {
  const errors: SessionFormErrors = {};

  if (input.subject.trim() === "") {
    errors.subject = "What will you study? Add a short topic.";
  }
  if (input.courseId === "") {
    errors.course = "Pick a course for this session.";
  }

  const text = input.durationText.trim();
  const minutes = Number(text);
  if (text === "" || !Number.isInteger(minutes)) {
    errors.duration = "Enter the length in whole minutes, for example 45.";
  } else if (minutes < MIN_DURATION || minutes > MAX_DURATION) {
    errors.duration = `Choose between ${MIN_DURATION} and ${MAX_DURATION} minutes.`;
  }

  return errors;
}
