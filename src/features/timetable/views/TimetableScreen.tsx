// Weekly timetable (Abubakar's screen), now reading from the timetable Model.
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTimetable } from "../controllers/useTimetable";
import { FIRST_HOUR, HOUR_HEIGHT } from "../model/timetableRules";

const DAY_WIDTH = 110;

export default function TimetableScreen() {
  const { hours, days, monthText, error } = useTimetable();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Weekly Timetable</Text>
      <Text style={styles.subtitle}>{monthText} · This week</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <ScrollView contentInsetAdjustmentBehavior="automatic" >
        <View style={styles.row}>
          {/* Time slots */}
          <View style={styles.timeColumn}>
            {hours.map((h) => (
              <Text key={h.hour} style={styles.hour}>
                {h.label}
              </Text>
            ))}
          </View>

          {/* Days */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {days.map((day) => (
              <View key={day.key} style={{ width: DAY_WIDTH }}>
                <Text style={styles.dayName}>{day.label}</Text>

                <View
                  style={[
                    styles.dayColumn,
                    { height: hours.length * HOUR_HEIGHT },
                  ]}
                >
                  {hours.map((h, i) => (
                    <View
                      key={h.hour}
                      style={[styles.line, { top: i * HOUR_HEIGHT }]}
                    />
                  ))}

                  {day.blocks.map((block) => (
                    <View
                      key={block.id}
                      style={[
                        styles.block,
                        {
                          top: (block.startHour - FIRST_HOUR) * HOUR_HEIGHT,
                          height:
                            (block.endHour - block.startHour) * HOUR_HEIGHT - 2,
                          backgroundColor: block.background,
                          borderLeftColor: block.color,
                        },
                      ]}
                    >
                      <Text style={styles.blockTitle}>{block.title}</Text>
                      <Text style={[styles.blockType, { color: block.color }]}>
                        {block.type}
                      </Text>
                      <Text style={styles.blockTime}>{block.timeText}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F7FB" },
  title: { fontSize: 22, fontWeight: "700", paddingHorizontal: 16, paddingTop: 16 },
  subtitle: { fontSize: 13, color: "#2F6FED", paddingHorizontal: 16, marginBottom: 12 },
  error: { color: "#DC2626", fontSize: 13, paddingHorizontal: 16, marginBottom: 8 },
  row: { flexDirection: "row" },

  timeColumn: { width: 50, paddingTop: 30 },
  hour: { height: HOUR_HEIGHT, fontSize: 10, color: "#6B7280", textAlign: "right", paddingRight: 6, marginTop: -6 },

  dayName: { height: 30, textAlign: "center", fontSize: 12, fontWeight: "600", color: "#374151" },
  dayColumn: { borderLeftWidth: 1, borderColor: "#E3E6EE" },
  line: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#E3E6EE" },

  block: { position: "absolute", left: 3, right: 3, borderRadius: 6, padding: 6, borderLeftWidth: 3 },
  blockTitle: { fontSize: 11, fontWeight: "700" },
  blockType: { fontSize: 10, fontWeight: "600" },
  blockTime: { fontSize: 9, color: "#6B7280", marginTop: 2 },
});
