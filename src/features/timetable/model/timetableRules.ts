import { toDateKey } from "../../../shared/utils/date";

export const FIRST_HOUR = 8;
export const LAST_HOUR = 16; // the grid shows 8:00 up to 16:00
export const HOUR_HEIGHT = 60;
export const OTHER_COLOR = "#8B3FD9";

// "8 AM", "12 PM", "1 PM" ...
export function formatHourLabel(hour: number): string {
  const suffix = hour < 12 ? "AM" : "PM";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve} ${suffix}`;
}

// "8:00 - 10:00", "1:00 - 2:00"
export function formatRange(start: number, end: number): string {
  const twelve = (h: number) => (h % 12 === 0 ? 12 : h % 12);
  return `${twelve(start)}:00 - ${twelve(end)}:00`;
}

// Monday to Friday of the week that contains `today`, e.g. "Mon 7".
export function getWeekDays(today: Date): { key: string; label: string }[] {
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const name = date.toLocaleDateString("en-GB", { weekday: "short" });
    return { key: toDateKey(date), label: `${name} ${date.getDate()}` };
  });
}

// A light version of a course colour for the block background.
export function tint(hexColor: string): string {
  return `${hexColor}22`;
}
