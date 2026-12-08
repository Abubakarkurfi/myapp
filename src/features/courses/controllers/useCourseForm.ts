import { useState } from "react";
import { COURSE_COLORS, CourseFormErrors, validateCourseInput } from "../model/courseRules";
import { useCourseStore } from "../model/CourseStore";

export function useCourseForm(courseId?: string) {
  const { courses, error, addCourse, updateCourse, deleteCourse } = useCourseStore();

  const existing = courseId ? courses.find((course) => course.id === courseId) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [code, setCode] = useState(existing?.code ?? "");
  const [color, setColor] = useState(existing?.color ?? COURSE_COLORS[courses.length % COURSE_COLORS.length]);
  const [errors, setErrors] = useState<CourseFormErrors>({});

  function changeName(text: string) {
    setName(text);
    setErrors((current) => ({ ...current, name: undefined }));
  }

  function changeCode(text: string) {
    setCode(text.toUpperCase());
    setErrors((current) => ({ ...current, code: undefined }));
  }

  async function save(): Promise<boolean> {
    const others = courses.filter((course) => course.id !== existing?.id);
    const found = validateCourseInput({ name, code }, others);
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    const data = { name: name.trim(), code: code.trim().toUpperCase(), color };
    return existing ? await updateCourse(existing.id, data) : await addCourse(data);
  }

  async function remove(): Promise<boolean> {
    return existing ? await deleteCourse(existing.id) : false;
  }

  return {
    isEditing: existing !== undefined,
    name,
    changeName,
    code,
    changeCode,
    color,
    setColor,
    colors: COURSE_COLORS,
    errors,
    saveError: error,
    save,
    remove,
  };
}
