import { ErrorBoundaryProps, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../../global.css";
import { setup } from "../core/setup";
import { StoreErrorBanner } from "../core/StoreErrorBanner";
import { CourseProvider } from "../features/courses";
import { ProjectProvider } from "../features/projects";
import { configureReminders } from "../features/reminders";
import { StudyProvider } from "../features/study";
import { TaskProvider } from "../features/tasks";

// if something crashes the student sees a message and a retry button instead of a blank screen.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "#F8FAFC",
      }}
    >
      <Text style={{ fontSize: 20, fontWeight: "700", color: "#0F172A" }}>
        Something went wrong
      </Text>
      <Text style={{ fontSize: 15, color: "#475569", marginTop: 8 }}>
        CampusFlow could not finish loading. {error.message}
      </Text>
      <Pressable
        onPress={retry}
        style={{
          marginTop: 20,
          backgroundColor: "#4F46E5",
          borderRadius: 16,
          paddingVertical: 14,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
          Try again
        </Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<Error | null>(null);

  // Create the tables (first launch only) before any screen reads data.
  useEffect(() => {
    setup()
      .then(() => setReady(true))
      .catch((err) =>
        setFailure(err instanceof Error ? err : new Error(String(err))),
      );
    configureReminders().catch(() => {});
  }, []);

  if (failure) throw failure; // caught by ErrorBoundary below
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <CourseProvider>
        <TaskProvider>
          <StudyProvider>
            <ProjectProvider>
              <StatusBar style="dark" />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                  name="task-form"
                  options={{ presentation: "modal" }}
                />
                <Stack.Screen
                  name="session-form"
                  options={{ presentation: "modal" }}
                />
                <Stack.Screen
                  name="courses"
                  options={{ headerShown: true, title: "My courses" }}
                />
                <Stack.Screen
                  name="course-form"
                  options={{ presentation: "modal" }}
                />
                <Stack.Screen
                  name="timetable"
                  options={{ headerShown: true, title: "Timetable" }}
                />
                <Stack.Screen
                  name="calendar-sync"
                  options={{ headerShown: true, title: "Calendar sync" }}
                />
                <Stack.Screen
                  name="project-form"
                  options={{ presentation: "modal" }}
                />
                <Stack.Screen
                  name="milestone-form"
                  options={{ presentation: "modal" }}
                />
                <Stack.Screen
                  name="projects"
                  options={{ headerShown: true, title: "Projects" }}
                />
              </Stack>
              <StoreErrorBanner />
            </ProjectProvider>
          </StudyProvider>
        </TaskProvider>
      </CourseProvider>
    </SafeAreaProvider>
  );
}
