import { useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import { useCourses } from "../../courses";
import { getEntries } from "../model/timetableRepository";
import { TimetableEntry } from "../model/types";
import {
  FIRST_HOUR,
  LAST_HOUR,
  OTHER_COLOR,
  formatHourLabel,
  formatRange,
  getWeekDays,
  tint,
} from "../model/timetableRules";

export function useTimetable() {
  const courses = useCourses();
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEntries()
      .then(setEntries)
      .catch((err) => setError(`Could not load your timetable. ${toErrorMessage(err)}`));
  }, []);
  const today = new Date();

  const hours = Array.from(
    { length: LAST_HOUR - FIRST_HOUR },
    (_, i) => FIRST_HOUR + i,
  ).map((hour) => ({ hour, label: formatHourLabel(hour) }));

  const days = getWeekDays(today).map((day, index) => ({
    ...day,
    blocks: entries.filter((entry) => entry.day === index).map((entry) => {
      const color =
        courses.find((course) => course.id === entry.courseId)?.color ??
        OTHER_COLOR;

      return {
        ...entry,
        color,
        background: tint(color),
        timeText: formatRange(entry.startHour, entry.endHour),
      };
    }),
  }));

  const monthText = today.toLocaleDateString("en-GB", { month: "long" });

  return { hours, days, monthText, error };
}
