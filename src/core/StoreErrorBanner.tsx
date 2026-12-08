// Shows save errors from the stores on every screen, so a failed tick or
// delete never disappears silently.
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ErrorBanner } from "../shared/components/ErrorBanner";
import { useCourseStore } from "../features/courses";
import { useProjectStore } from "../features/projects";
import { useStudyStore } from "../features/study";
import { useTaskStore } from "../features/tasks";

export function StoreErrorBanner() {
  const insets = useSafeAreaInsets();
  const tasks = useTaskStore();
  const study = useStudyStore();
  const courses = useCourseStore();
  const projects = useProjectStore();

  const message = tasks.error ?? study.error ?? courses.error ?? projects.error;
  if (!message) return null;

  const dismiss = () => {
    tasks.clearError();
    study.clearError();
    courses.clearError();
    projects.clearError();
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", top: insets.top + 4, left: 0, right: 0, zIndex: 10 }}
    >
      <ErrorBanner message={message} onDismiss={dismiss} />
    </View>
  );
}
