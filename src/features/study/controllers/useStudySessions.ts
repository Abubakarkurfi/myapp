import { sortByStart } from "../model/studyRules";
import { useStudyStore } from "../model/StudyStore";
import { StudySession } from "../model/types";

export function useStudySessions(): StudySession[] {
  const { sessions } = useStudyStore();
  return sortByStart(sessions);
}
