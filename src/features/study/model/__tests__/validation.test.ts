import { validateTaskInput } from "../../../tasks/model/taskRules";
import { validateSessionInput } from "../studyRules";

describe("form validation", () => {
  test("task form: a blank title and a missing course give friendly errors", () => {
    expect(validateTaskInput({ title: "   ", courseId: "" })).toEqual({
      title: "Give your task a title.",
      course: "Pick a course for this task.",
    });
    expect(validateTaskInput({ title: "Read chapter 4", courseId: "c1" })).toEqual({});
  });

  test("session form: accepts a valid session", () => {
    expect(
      validateSessionInput({ subject: "UML", courseId: "c3", durationText: "45" }),
    ).toEqual({});
  });

  test("session form: rejects empty, non-numeric and out-of-range lengths", () => {
    const base = { subject: "UML", courseId: "c3" };

    expect(validateSessionInput({ ...base, durationText: "" }).duration).toBeDefined();
    expect(validateSessionInput({ ...base, durationText: "1.5" }).duration).toBeDefined();
    expect(validateSessionInput({ ...base, durationText: "2" }).duration).toContain("between 5 and 480");
    expect(validateSessionInput({ ...base, durationText: "999" }).duration).toContain("between 5 and 480");
    expect(validateSessionInput({ ...base, durationText: "5" }).duration).toBeUndefined();
    expect(validateSessionInput({ ...base, durationText: "480" }).duration).toBeUndefined();
  });
});
