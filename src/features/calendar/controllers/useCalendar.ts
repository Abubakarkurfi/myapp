import { useState } from "react";
import { formatTime, toDateKey } from "../../../shared/utils/date";
import { useCourses } from "../../courses";
import { getDeadlineStatus, useTaskStore } from "../../tasks";
import {
  buildMonthCells,
  dateKeyOf,
  formatMonthTitle,
  formatSelectedDate,
} from "../model/calendarRules";

export function useCalendar() {
  const { tasks, toggleTask } = useTaskStore();
  const courses = useCourses();

  const today = new Date();
  const todayKey = toDateKey(today);

  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const tasksOn = (key: string) =>
    tasks.filter((task) => toDateKey(new Date(task.dueDate)) === key);

  const cells = buildMonthCells(month);
  const weeks = Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7).map((day) => {
      if (day === null) return null;

      const key = dateKeyOf(month.getFullYear(), month.getMonth(), day);
      const dayTasks = tasksOn(key);
      const statuses = dayTasks.map(getDeadlineStatus);

      return {
        day,
        key,
        taskCount: dayTasks.length,
        isToday: key === todayKey,
        isSelected: key === selectedDate,
        hasOverdue: statuses.includes("overdue"),
        hasPending:
          statuses.includes("today") || statuses.includes("upcoming"),
        hasCompleted: statuses.includes("done"),
      };
    }),
  );

  const selectedTasks = tasksOn(selectedDate).map((task) => ({
    task,
    overdue: getDeadlineStatus(task) === "overdue",
    courseName: courses.find((course) => course.id === task.courseId)?.name,
    timeText: formatTime(task.dueDate),
  }));

  function changeMonth(direction: number) {
    setMonth(
      new Date(month.getFullYear(), month.getMonth() + direction, 1),
    );
  }

  function goToToday() {
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayKey);
  }

  return {
    monthTitle: formatMonthTitle(month),
    weeks,
    selectedLabel: formatSelectedDate(selectedDate),
    selectedTasks,
    selectDate: setSelectedDate,
    changeMonth,
    goToToday,
    toggleTask,
  };
}
