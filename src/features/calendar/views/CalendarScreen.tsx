// Deadline calendar (Mahmoud's screen), now reading the shared task Model.
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCalendar } from "../controllers/useCalendar";
import { WEEKDAY_LETTERS } from "../model/calendarRules";

const COLORS = {
  background: "#FFFFFF",
  white: "#FFFFFF",
  blue: "#1769FF",
  lightBlue: "#EAF2FF",
  text: "#10213A",
  muted: "#718096",
  border: "#E2EAF5",
  red: "#C24141",
  lightRed: "#FDECEC",
  amber: "#D99000",
};

export default function CalendarScreen() {
  const {
    monthTitle,
    weeks,
    selectedLabel,
    selectedTasks,
    selectDate,
    changeMonth,
    goToToday,
    toggleTask,
  } = useCalendar();

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>CAMPUSFLOW</Text>
          <Text style={styles.pageTitle}>Deadline calendar</Text>
          <Text style={styles.subtitle}>Stay on top of your studies.</Text>
        </View>

        <Pressable style={styles.todayButton} onPress={goToToday}>
          <Text style={styles.todayButtonText}>Today</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Monthly calendar */}
        <View style={styles.calendarCard}>
          <View style={styles.monthHeader}>
            <View>
              <Text style={styles.monthTitle}>{monthTitle}</Text>
              <Text style={styles.monthSubtitle}>
                Select a date to view tasks
              </Text>
            </View>

            <View style={styles.monthControls}>
              <Pressable
                accessibilityLabel="Previous month"
                style={styles.arrowButton}
                onPress={() => changeMonth(-1)}
              >
                <Text style={styles.arrowText}>{"‹"}</Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Next month"
                style={styles.arrowButton}
                onPress={() => changeMonth(1)}
              >
                <Text style={styles.arrowText}>{"›"}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAY_LETTERS.map((letter, index) => (
              <Text key={index} style={styles.weekday}>
                {letter}
              </Text>
            ))}
          </View>

          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.weekRow}>
              {week.map((cell, dayIndex) => {
                if (cell === null) {
                  return (
                    <View
                      key={`empty-${weekIndex}-${dayIndex}`}
                      style={styles.dayCell}
                    />
                  );
                }

                return (
                  <Pressable
                    key={cell.key}
                    accessibilityRole="button"
                    accessibilityLabel={`${cell.key}, ${cell.taskCount} tasks`}
                    onPress={() => selectDate(cell.key)}
                    style={styles.dayCell}
                  >
                    <View
                      style={[
                        styles.dayNumber,
                        cell.isToday && styles.todayCircle,
                        cell.isSelected && styles.selectedCircle,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          cell.isToday && styles.todayText,
                          cell.isSelected && styles.selectedText,
                        ]}
                      >
                        {cell.day}
                      </Text>
                    </View>

                    <View style={styles.dotsRow}>
                      {cell.hasOverdue && (
                        <View
                          style={[styles.dot, { backgroundColor: COLORS.red }]}
                        />
                      )}
                      {cell.hasPending && (
                        <View
                          style={[styles.dot, { backgroundColor: COLORS.blue }]}
                        />
                      )}
                      {cell.hasCompleted && (
                        <View
                          style={[styles.dot, { backgroundColor: "#B8BBAE" }]}
                        />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}

          <View style={styles.legend}>
            <LegendDot color={COLORS.blue} label="Upcoming" />
            <LegendDot color={COLORS.red} label="Overdue" />
            <LegendDot color="#B8BBAE" label="Completed" />
          </View>
        </View>

        {/* Deadlines of the selected day */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Your deadlines</Text>
            <Text style={styles.sectionSubtitle}>{selectedLabel}</Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>{selectedTasks.length}</Text>
          </View>
        </View>

        {selectedTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>✦</Text>
            <Text style={styles.emptyTitle}>Nothing scheduled</Text>
            <Text style={styles.emptyText}>
              Enjoy the free time or choose another date.
            </Text>
          </View>
        ) : (
          selectedTasks.map(({ task, overdue, courseName, timeText }) => (
            <View key={task.id} style={styles.taskCard}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: task.completed }}
                onPress={() => toggleTask(task.id)}
                style={[
                  styles.checkCircle,
                  task.completed && styles.checkedCircle,
                ]}
              >
                {task.completed && <Text style={styles.checkMark}>✓</Text>}
              </Pressable>

              <View style={styles.taskDetails}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.completed && styles.completedTitle,
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={styles.taskSubject}>{courseName}</Text>
                <Text style={styles.taskTime}>{timeText}</Text>
              </View>

              <View style={styles.taskRight}>
                <View
                  style={[
                    styles.priorityBadge,
                    overdue
                      ? styles.overdueBadge
                      : task.priority === "high"
                        ? styles.highBadge
                        : styles.normalBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      overdue && { color: COLORS.red },
                    ]}
                  >
                    {task.completed
                      ? "Done"
                      : overdue
                        ? "Overdue"
                        : task.priority}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>✦</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>A little progress adds up</Text>
            <Text style={styles.tipText}>
              Tap the circle beside a task to mark it complete.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: {
    color: COLORS.blue,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 7,
  },
  pageTitle: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },
  todayButton: {
    backgroundColor: COLORS.lightBlue,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },
  todayButtonText: {
    color: COLORS.blue,
    fontSize: 13,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 22,
  },
  calendarCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingTop: 19,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 5,
    marginBottom: 22,
  },
  monthTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },
  monthSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 5,
  },
  monthControls: {
    flexDirection: "row",
    gap: 8,
  },
  arrowButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    fontSize: 25,
    color: COLORS.text,
    lineHeight: 29,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
    paddingBottom: 10,
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 53,
    alignItems: "center",
    paddingTop: 2,
  },
  dayNumber: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "500",
  },
  todayCircle: {
    borderWidth: 1.5,
    borderColor: COLORS.blue,
  },
  todayText: {
    color: COLORS.blue,
    fontWeight: "800",
  },
  selectedCircle: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },
  selectedText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 3,
    marginTop: 3,
    height: 5,
    alignItems: "center",
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 15,
    paddingHorizontal: 5,
    paddingTop: 17,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendText: {
    fontSize: 10,
    color: COLORS.muted,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 26,
    marginBottom: 13,
    paddingHorizontal: 3,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  countBadge: {
    backgroundColor: COLORS.lightBlue,
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    color: COLORS.blue,
    fontWeight: "800",
    fontSize: 13,
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 11,
  },
  checkCircle: {
    width: 23,
    height: 23,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#C8CBBF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkedCircle: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },
  checkMark: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },
  taskDetails: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 19,
  },
  completedTitle: {
    color: COLORS.muted,
    textDecorationLine: "line-through",
  },
  taskSubject: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },
  taskTime: {
    fontSize: 11,
    color: COLORS.blue,
    marginTop: 7,
    fontWeight: "600",
  },
  taskRight: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  highBadge: {
    backgroundColor: COLORS.lightRed,
  },
  overdueBadge: {
    backgroundColor: COLORS.lightRed,
  },
  normalBadge: {
    backgroundColor: COLORS.lightBlue,
  },
  priorityText: {
    textTransform: "capitalize",
    color: COLORS.blue,
    fontSize: 10,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 26,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 28,
    color: COLORS.blue,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 7,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 16,
    padding: 15,
    marginTop: 9,
    marginBottom: 10,
  },
  tipIcon: {
    fontSize: 21,
    color: COLORS.blue,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.blue,
  },
  tipText: {
    fontSize: 11,
    color: COLORS.blue,
    marginTop: 5,
    lineHeight: 16,
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 12,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
  },
  navIcon: {
    fontSize: 22,
    color: "#A0A296",
  },
  activeNavIcon: {
    color: COLORS.blue,
  },
  navLabel: {
    fontSize: 10,
    color: "#A0A296",
  },
  activeNavLabel: {
    color: COLORS.blue,
    fontWeight: "800",
  },
});
