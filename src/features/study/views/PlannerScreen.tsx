// Study-session planner (Abubakar's screen), now reading from the study Model.
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatShortDate, formatTime } from "../../../shared/utils/date";
import { usePlanner } from "../controllers/usePlanner";

export default function PlannerScreen() {
  const { items } = usePlanner();
  const router = useRouter();

  return (
    <SafeAreaView edges={["top"]} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Study Planner</Text>

        {/* Add session action */}
        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/session-form")}
        >
          <Text style={styles.addText}>+ Add Session</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {items.map(({ session, course, durationText }) => (
          <View
            key={session.id}
            style={[
              styles.card,
              { borderLeftColor: course?.color ?? "#2F6FED" },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.course}>{session.subject}</Text>
              <Text style={styles.courseName}>{course?.code}</Text>
              <Text style={styles.detail}>
                📅 {formatShortDate(session.startsAt)}
              </Text>
              <Text style={styles.detail}>
                🕒 {formatTime(session.startsAt)}
              </Text>
              <Text style={styles.detail}>
                ⏱ {durationText}
              </Text>
            </View>

            {/* Edit session action */}
            <Pressable
              style={styles.editButton}
              onPress={() =>
                router.push({ pathname: "/session-form", params: { id: session.id } })
              }
            >
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F7FB" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: { fontSize: 22, fontWeight: "700" },

  addButton: {
    backgroundColor: "#2F6FED",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addText: { color: "#fff", fontWeight: "600" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E3E6EE",
    borderLeftWidth: 4,
  },
  course: { fontSize: 16, fontWeight: "700" },
  courseName: { fontSize: 12, color: "#6B7280", marginBottom: 4 },
  detail: { fontSize: 13, color: "#4B5563", marginTop: 2 },

  editButton: {
    borderWidth: 1,
    borderColor: "#2F6FED",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editText: { color: "#2F6FED", fontWeight: "600" },
});
