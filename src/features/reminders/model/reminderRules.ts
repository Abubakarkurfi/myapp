// Pure rules for reminders, easy to unit test.
export const REMINDER_LEAD_MINUTES = 60;

// When should the notification fire? One hour before the due time.
// Returns null when that moment has already passed, so nothing is scheduled.
export function getReminderTime(
  dueDateIso: string,
  now: Date = new Date(),
): Date | null {
  const due = new Date(dueDateIso);
  if (Number.isNaN(due.getTime())) return null;

  const fireAt = new Date(due.getTime() - REMINDER_LEAD_MINUTES * 60 * 1000);
  return fireAt.getTime() > now.getTime() ? fireAt : null;
}

export function buildReminderText(title: string): { title: string; body: string } {
  return {
    title: "Deadline coming up",
    body: `“${title}” is due in ${REMINDER_LEAD_MINUTES} minutes.`,
  };
}
