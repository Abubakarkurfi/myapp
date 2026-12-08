import { toDateKey } from "../../../shared/utils/date";

export const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

// Cells of a month grid, Monday first. null = empty cell before/after the month.
export function buildMonthCells(month: Date): (number | null)[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const leading = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();

  const cells: (number | null)[] = [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

export function formatMonthTitle(month: Date): string {
  return month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

// "2026-12-02" -> "Wednesday, December 2"
export function formatSelectedDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function dateKeyOf(year: number, month: number, day: number): string {
  return toDateKey(new Date(year, month, day));
}
