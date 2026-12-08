// Projects and milestones: create projects, add milestones and tasks, tick them off.
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useProjects } from "../controllers/useProjects";
import { STATUS_COLORS } from "../model/projectRules";
import { Milestone, MilestoneStatus } from "../model/types";

type MilestoneCardProps = {
  milestone: Milestone;
  status: MilestoneStatus;
  onEdit: () => void;
  onToggle: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (name: string) => Promise<string | null>;
};

// One milestone with its tasks and an "add a task" box.
function MilestoneCard(props: MilestoneCardProps) {
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  async function handleAdd() {
    const error = await props.onAddTask(draft);
    setProblem(error);
    if (error === null) setDraft("");
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>{props.milestone.title}</Text>
        <Text
          style={[
            styles.badge,
            { color: STATUS_COLORS[props.status], borderColor: STATUS_COLORS[props.status] },
          ]}
        >
          {props.status}
        </Text>
        <Pressable onPress={props.onEdit} hitSlop={8} accessibilityLabel="Edit milestone">
          <Text style={styles.link}>Edit</Text>
        </Pressable>
      </View>

      {props.milestone.tasks.map((task) => (
        <View key={task.id} style={styles.task}>
          <Pressable
            style={styles.taskMain}
            onPress={() => props.onToggle(task.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.done }}
          >
            <View style={[styles.box, task.done && styles.boxDone]}>
              {task.done && <Text style={styles.tick}>✓</Text>}
            </View>
            <Text style={[styles.taskText, task.done && styles.taskDone]}>{task.name}</Text>
          </Pressable>
          <Pressable onPress={() => props.onDeleteTask(task.id)} hitSlop={8} accessibilityLabel="Delete task">
            <Text style={styles.remove}>✕</Text>
          </Pressable>
        </View>
      ))}

      <View style={styles.addRow}>
        <TextInput
          value={draft}
          onChangeText={(text) => {
            setDraft(text);
            setProblem(null);
          }}
          placeholder="Add a task"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={handleAdd}
        />
        <Pressable onPress={handleAdd} style={styles.addTaskButton}>
          <Text style={styles.addTaskText}>Add</Text>
        </Pressable>
      </View>
      {problem && <Text style={styles.error}>{problem}</Text>}
    </View>
  );
}

export default function ProjectsScreen() {
  const projects = useProjects();
  const router = useRouter();

  return (
    <ScrollView style={styles.screen} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, paddingTop: 24, paddingBottom: 48 }}>
      <View style={[styles.row, { marginBottom: 12 }]}>
        <Text style={[styles.title, { flex: 1 }]}>Projects</Text>
        <Pressable style={styles.addButton} onPress={() => router.push("/project-form")}>
          <Text style={styles.addText}>+ New project</Text>
        </Pressable>
      </View>

      {projects.error && <Text style={styles.error}>{projects.error}</Text>}

      {projects.cards.length === 0 && (
        <Text style={styles.empty}>No projects yet. Tap “+ New project” to start one.</Text>
      )}

      {projects.cards.map(({ project, course, progress }) => (
        <Pressable
          key={project.id}
          onPress={() => projects.setSelectedId(project.id)}
          style={[
            styles.card,
            { borderLeftWidth: 4, borderLeftColor: course?.color ?? "#2F6FED" },
            project.id === projects.selected?.id && styles.cardSelected,
          ]}
        >
          <View style={styles.row}>
            <Text style={[styles.cardTitle, { flex: 1 }]}>{project.name}</Text>
            {project.id === projects.selected?.id && (
              <Pressable
                onPress={() => router.push({ pathname: "/project-form", params: { id: project.id } })}
                hitSlop={8}
                accessibilityLabel="Edit project"
              >
                <Text style={styles.link}>Edit</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.small}>
            {course?.code} · {progress}% complete
          </Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${progress}%`, backgroundColor: course?.color ?? "#2F6FED" },
              ]}
            />
          </View>
        </Pressable>
      ))}

      {projects.selected && (
        <>
          <View style={[styles.row, { marginTop: 16, marginBottom: 10 }]}>
            <Text style={[styles.section, { flex: 1 }]}>Milestones · {projects.selected.name}</Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/milestone-form",
                  params: { projectId: projects.selected?.id },
                })
              }
            >
              <Text style={styles.link}>+ Milestone</Text>
            </Pressable>
          </View>

          {projects.milestones.length === 0 && (
            <Text style={styles.empty}>No milestones yet. Add the first step of this project.</Text>
          )}

          {projects.milestones.map(({ milestone, status }) => (
            <MilestoneCard
              key={milestone.id}
              milestone={milestone}
              status={status}
              onEdit={() =>
                router.push({
                  pathname: "/milestone-form",
                  params: { projectId: projects.selected?.id, id: milestone.id },
                })
              }
              onToggle={(taskId) => void projects.toggleTask(milestone.id, taskId)}
              onDeleteTask={(taskId) => void projects.deleteTask(milestone.id, taskId)}
              onAddTask={(name) => projects.addTask(milestone.id, name)}
            />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F7FB" },
  title: { fontSize: 22, fontWeight: "700" },
  section: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  empty: { color: "#6B7280", fontSize: 14, marginVertical: 8 },
  error: { color: "#DC2626", fontSize: 13, marginTop: 6, marginBottom: 6 },

  addButton: { backgroundColor: "#2F6FED", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addText: { color: "#fff", fontWeight: "600" },
  link: { color: "#2F6FED", fontWeight: "600", fontSize: 13 },

  card: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#E3E6EE" },
  cardSelected: { borderColor: "#2F6FED" },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  small: { fontSize: 12, color: "#6B7280", marginTop: 4 },

  track: { height: 6, backgroundColor: "#E3E6EE", borderRadius: 3, marginTop: 10 },
  fill: { height: 6, borderRadius: 3 },

  badge: { fontSize: 11, fontWeight: "600", borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },

  task: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  taskMain: { flex: 1, flexDirection: "row", alignItems: "center" },
  box: { width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: "#9CA3AF", marginRight: 10, alignItems: "center", justifyContent: "center" },
  boxDone: { backgroundColor: "#16A34A", borderColor: "#16A34A" },
  tick: { color: "#fff", fontSize: 11, fontWeight: "700" },
  taskText: { fontSize: 14, flexShrink: 1 },
  taskDone: { color: "#9CA3AF", textDecorationLine: "line-through" },
  remove: { color: "#9CA3AF", fontSize: 14, paddingLeft: 8 },

  addRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: "#E3E6EE", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 14, backgroundColor: "#F9FAFB" },
  addTaskButton: { borderWidth: 1, borderColor: "#2F6FED", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  addTaskText: { color: "#2F6FED", fontWeight: "600" },
});
