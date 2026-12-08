import { buildReminderText, getReminderTime } from "../reminderRules";

describe("reminder rules", () => {
  const now = new Date(2026, 11, 8, 12, 0);

  test("fires 60 minutes before the due time", () => {
    const due = new Date(2026, 11, 8, 15, 0);

    expect(getReminderTime(due.toISOString(), now)).toEqual(
      new Date(2026, 11, 8, 14, 0),
    );
  });

  test("returns null when the reminder moment has already passed", () => {
    const dueSoon = new Date(2026, 11, 8, 12, 30); // reminder would be 11:30
    const dueEarlier = new Date(2026, 11, 8, 9, 0);

    expect(getReminderTime(dueSoon.toISOString(), now)).toBeNull();
    expect(getReminderTime(dueEarlier.toISOString(), now)).toBeNull();
  });

  test("returns null for an invalid date and puts the title in the text", () => {
    expect(getReminderTime("not a date", now)).toBeNull();
    expect(buildReminderText("Submit report").body).toContain("Submit report");
  });
});
