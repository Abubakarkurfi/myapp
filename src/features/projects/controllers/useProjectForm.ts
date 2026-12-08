import { useState } from "react";
import { useCourses } from "../../courses";
import { ProjectFormErrors, validateProjectInput } from "../model/projectRules";
import { useProjectStore } from "../model/ProjectStore";

export function useProjectForm(projectId?: string) {
  const store = useProjectStore();
  const courses = useCourses();
  const existing = projectId ? store.projects.find((p) => p.id === projectId) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [courseId, setCourseId] = useState(existing?.courseId ?? "");
  const [errors, setErrors] = useState<ProjectFormErrors>({});

  function changeName(text: string) {
    setName(text);
    setErrors((current) => ({ ...current, name: undefined }));
  }

  function changeCourse(id: string) {
    setCourseId(id);
    setErrors((current) => ({ ...current, course: undefined }));
  }

  async function save(): Promise<boolean> {
    const found = validateProjectInput({ name, courseId });
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    const data = { name: name.trim(), courseId };
    if (existing) return store.updateProject(existing.id, data);
    return (await store.addProject(data)) !== null;
  }

  async function remove(): Promise<boolean> {
    return existing ? store.deleteProject(existing.id) : false;
  }

  return {
    isEditing: existing !== undefined,
    courses,
    name,
    changeName,
    courseId,
    changeCourse,
    errors,
    saveError: store.error,
    save,
    remove,
  };
}
