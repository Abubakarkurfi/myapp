import { useState } from "react";
import { daysFromNow, startOfDay } from "../../../shared/utils/date";
import { useCourses } from "../../courses";
import { ensureReminderPermission, sendTestReminder } from "../../reminders";
import { toErrorMessage } from "../../../shared/utils/errors";
import { TaskFormErrors, validateTaskInput } from "../model/taskRules";
import { useTaskStore } from "../model/TaskStore";
import { Priority } from "../model/types";

export function useTaskForm(taskId?: string) {
  const { tasks, addTask, updateTask, deleteTask, error, clearError } =
    useTaskStore();
  const courses = useCourses();

  const existingTask = taskId
    ? tasks.find((task) => task.id === taskId)
    : undefined;

  const [title, setTitle] = useState(existingTask?.title ?? "");
  const [notes, setNotes] = useState(existingTask?.notes ?? "");
  const [courseId, setCourseId] = useState(existingTask?.courseId ?? "");
  const [dueDate, setDueDate] = useState(
    existingTask?.dueDate ?? daysFromNow(1),
  );
  const [priority, setPriority] = useState<Priority>(
    existingTask?.priority ?? "medium",
  );
  const [reminder, setReminder] = useState(existingTask?.reminder ?? false);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);

  // Turning reminders on needs the phone's permission first.
  async function changeReminder(value: boolean) {
    setReminderMessage(null);
    if (!value) {
      setReminder(false);
      return;
    }

    try {
      const allowed = await ensureReminderPermission();
      if (!allowed) {
        setReminder(false);
        setReminderMessage(
          "Notifications are turned off for CampusFlow. Allow them in your phone's settings to get reminders.",
        );
        return;
      }
      setReminder(true);
    } catch (err) {
      setReminder(false);
      setReminderMessage(`Could not turn on reminders. ${toErrorMessage(err)}`);
    }
  }

  async function testReminder() {
    try {
      if (!(await ensureReminderPermission())) {
        setReminderMessage("Allow notifications in your phone's settings first.");
        return;
      }
      await sendTestReminder();
      setReminderMessage("Test reminder sent. It appears in about 5 seconds.");
    } catch (err) {
      setReminderMessage(`Could not send the test. ${toErrorMessage(err)}`);
    }
  }

  const QUICK_DATES = [
    { label: "Today", days: 0 },
    { label: "Tomorrow", days: 1 },
    { label: "Next week", days: 7 },
  ];

  // Quick buttons keep the chosen time and only change the day.
  const quickDates = QUICK_DATES.map((quick) => ({
    ...quick,
    selected:
      startOfDay(new Date(dueDate)).getTime() ===
      startOfDay(new Date(daysFromNow(quick.days))).getTime(),
  }));

  function pickQuickDate(days: number) {
    const newDate = new Date(daysFromNow(days));
    const current = new Date(dueDate);
    newDate.setHours(current.getHours(), current.getMinutes());
    setDueDate(newDate.toISOString());
  }

  function changeTitle(text: string) {
    setTitle(text);
    setErrors((current) => ({ ...current, title: undefined }));
  }

  function changeCourse(id: string) {
    setCourseId(id);
    setErrors((current) => ({ ...current, course: undefined }));
  }

  async function save(): Promise<boolean> {
    const foundErrors = validateTaskInput({ title, courseId });
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return false;

    const data = {
      title: title.trim(),
      notes: notes.trim(),
      courseId,
      dueDate,
      priority,
      reminder,
    };

    return existingTask ? updateTask(existingTask.id, data) : addTask(data);
  }

  async function remove(): Promise<boolean> {
    return existingTask ? await deleteTask(existingTask.id) : false;
  }

  return {
    isEditing: existingTask !== undefined,
    courses,
    title,
    changeTitle,
    notes,
    setNotes,
    courseId,
    changeCourse,
    dueDate,
    setDueDate,
    quickDates,
    pickQuickDate,
    priority,
    setPriority,
    reminder,
    changeReminder,
    reminderMessage,
    testReminder,
    errors,
    saveError: error,
    clearSaveError: clearError,
    save,
    remove,
  };
}
