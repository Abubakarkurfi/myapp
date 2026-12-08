import { useState } from "react";
import { daysFromNow } from "../../../shared/utils/date";
import { useCourses } from "../../courses";
import { SessionFormErrors, validateSessionInput } from "../model/studyRules";
import { useStudyStore } from "../model/StudyStore";

export function useSessionForm(sessionId?: string) {
  const { sessions, addSession, updateSession, deleteSession, error } =
    useStudyStore();
  const courses = useCourses();

  const existing = sessionId
    ? sessions.find((session) => session.id === sessionId)
    : undefined;

  const [subject, setSubject] = useState(existing?.subject ?? "");
  const [courseId, setCourseId] = useState(existing?.courseId ?? "");
  const [startsAt, setStartsAt] = useState(
    existing?.startsAt ?? daysFromNow(1, 18, 0),
  );
  const [durationText, setDurationText] = useState(
    String(existing?.durationMin ?? 60),
  );
  const [errors, setErrors] = useState<SessionFormErrors>({});

  function changeSubject(text: string) {
    setSubject(text);
    setErrors((current) => ({ ...current, subject: undefined }));
  }

  function changeCourse(id: string) {
    setCourseId(id);
    setErrors((current) => ({ ...current, course: undefined }));
  }

  function changeDuration(text: string) {
    setDurationText(text.replace(/[^0-9]/g, ""));
    setErrors((current) => ({ ...current, duration: undefined }));
  }

  async function save(): Promise<boolean> {
    const found = validateSessionInput({ subject, courseId, durationText });
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    const data = {
      subject: subject.trim(),
      courseId,
      startsAt,
      durationMin: Number(durationText),
    };
    return existing ? await updateSession(existing.id, data) : await addSession(data);
  }

  async function remove(): Promise<boolean> {
    return existing ? await deleteSession(existing.id) : false;
  }

  return {
    isEditing: existing !== undefined,
    courses,
    subject,
    changeSubject,
    courseId,
    changeCourse,
    startsAt,
    setStartsAt,
    durationText,
    changeDuration,
    errors,
    saveError: error,
    save,
    remove,
  };
}
