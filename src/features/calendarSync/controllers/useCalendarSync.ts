import { useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import { useCourses } from "../../courses";
import { useTaskStore } from "../../tasks";
import {
  createEvent,
  deleteEvent,
  DeviceCalendar,
  ensureCalendarPermission,
  listWritableCalendars,
  updateEvent,
} from "../model/calendarService";
import {
  getLinks,
  getSelectedCalendarId,
  removeLink,
  saveLink,
  saveSelectedCalendarId,
} from "../model/syncRepository";
import { buildSyncMessage, planSync, SyncResult } from "../model/syncRules";

export type SyncStatus = "idle" | "working" | "success" | "error";

export function useCalendarSync() {
  const { tasks } = useTaskStore();
  const courses = useCourses();

  const [calendars, setCalendars] = useState<DeviceCalendar[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);

  // Remember which calendar was chosen last time.
  useEffect(() => {
    getSelectedCalendarId()
      .then(setSelectedId)
      .catch(() => setSelectedId(null));
  }, []);

  const courseName = (courseId: string) =>
    courses.find((course) => course.id === courseId)?.name;

  function fail(text: string) {
    setStatus("error");
    setMessage(text);
  }

  async function loadCalendars() {
    setStatus("working");
    setMessage(null);
    try {
      if (!(await ensureCalendarPermission())) {
        return fail(
          "Calendar access is off for CampusFlow. Allow it in your phone's Settings, then try again.",
        );
      }

      const found = await listWritableCalendars();
      setCalendars(found);
      if (found.length === 0) {
        return fail("No calendar on this phone accepts new events. Add one in the Calendar app first.");
      }
      setStatus("idle");
    } catch (err) {
      fail(`Could not read your calendars. ${toErrorMessage(err)}`);
    }
  }

  async function selectCalendar(id: string) {
    setSelectedId(id);
    try {
      await saveSelectedCalendarId(id);
    } catch (err) {
      fail(`Could not remember your choice. ${toErrorMessage(err)}`);
    }
  }

  async function syncNow() {
    if (!selectedId) {
      return fail("Choose a calendar first.");
    }

    setStatus("working");
    setMessage(null);

    try {
      if (!(await ensureCalendarPermission())) {
        return fail("Calendar access is off for CampusFlow. Allow it in your phone's Settings.");
      }

      const links = await getLinks();
      const plan = planSync(tasks, links);
      const result: SyncResult = {
        created: 0,
        updated: 0,
        removed: 0,
        skipped: plan.skipped,
        failed: 0,
      };

      const noteFailure = (err: unknown) => {
        result.failed += 1;
        result.firstError ??= toErrorMessage(err);
      };

      for (const task of plan.toCreate) {
        try {
          const eventId = await createEvent(selectedId, task, courseName(task.courseId));
          await saveLink(task.id, { eventId, calendarId: selectedId });
          result.created += 1;
        } catch (err) {
          noteFailure(err);
        }
      }

      for (const task of plan.toUpdate) {
        const link = links[task.id];
        try {
          await updateEvent(link.eventId, task, courseName(task.courseId));
          result.updated += 1;
        } catch {
          // The event was probably deleted in the Calendar app: add it again.
          try {
            const eventId = await createEvent(selectedId, task, courseName(task.courseId));
            await saveLink(task.id, { eventId, calendarId: selectedId });
            result.updated += 1;
          } catch (err) {
            noteFailure(err);
          }
        }
      }

      for (const { taskId, link } of plan.toRemove) {
        try {
          await deleteEvent(link.eventId);
        } catch {
          // Already gone from the calendar, so there is nothing left to delete.
        }
        await removeLink(taskId);
        result.removed += 1;
      }

      setMessage(buildSyncMessage(result));
      setStatus(result.failed === 0 ? "success" : "error");
    } catch (err) {
      fail(`Sync stopped. ${toErrorMessage(err)}`);
    }
  }

  return {
    calendars,
    selectedId,
    status,
    message,
    pendingCount: tasks.filter((task) => !task.completed).length,
    loadCalendars,
    selectCalendar,
    syncNow,
  };
}
