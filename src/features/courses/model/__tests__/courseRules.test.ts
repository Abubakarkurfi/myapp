import { describeDeleteError, validateCourseInput } from "../courseRules";
import { Course } from "../types";

const existing: Course[] = [
  { id: "c1", name: "Database Systems", code: "CSCI31", color: "#F59E0B" },
];

describe("course rules", () => {
  test("accepts a new course with a name and a unique code", () => {
    expect(validateCourseInput({ name: "Networks", code: "csci40" }, existing)).toEqual({});
  });

  test("rejects an empty name, an empty code and a code that is too long", () => {
    expect(validateCourseInput({ name: " ", code: "" }, existing)).toEqual({
      name: "Enter the course name, for example Database Systems.",
      code: "Enter the course code, for example CSCI31.",
    });
    expect(validateCourseInput({ name: "Networks", code: "ABCDEFGHIJKLM" }, existing).code).toContain("at most 12");
  });

  test("rejects a duplicate code (ignoring case) and explains a blocked delete", () => {
    expect(validateCourseInput({ name: "Copy", code: "csci31" }, existing).code).toBe(
      "You already have a course with this code.",
    );
    expect(describeDeleteError("FOREIGN KEY constraint failed")).toContain("still has tasks");
    expect(describeDeleteError("disk I/O error")).toBe("disk I/O error");
  });
});
