import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useCalendarSync } from "../controllers/useCalendarSync";

export default function CalendarSyncScreen() {
  const sync = useCalendarSync();
  const busy = sync.status === "working";

  const failed = sync.status === "error";

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
    >
      <Text className="text-2xl font-bold text-slate-900">Calendar sync</Text>
      <Text className="text-[15px] text-slate-600 mt-2">
        Add your pending task deadlines to a calendar on this phone. Completed
        tasks are removed from it, and edits are updated.
      </Text>

      <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">
        1. Choose a calendar
      </Text>
      <Pressable
        onPress={sync.loadCalendars}
        disabled={busy}
        className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex-row items-center"
      >
        <Ionicons name="calendar-outline" size={18} color="#4F46E5" />
        <Text className="ml-2 text-[15px] font-semibold text-slate-800">
          {sync.calendars.length > 0 ? "Refresh calendars" : "Show my calendars"}
        </Text>
      </Pressable>

      {sync.calendars.map((calendar) => {
        const selected = sync.selectedId === calendar.id;
        return (
          <Pressable
            key={calendar.id}
            onPress={() => sync.selectCalendar(calendar.id)}
            className={`mt-2 flex-row items-center rounded-2xl px-4 py-3 border ${selected ? "bg-indigo-50 border-indigo-400" : "bg-white border-slate-200"}`}
          >
            <View
              style={{ backgroundColor: calendar.color ?? "#4F46E5" }}
              className="w-3 h-3 rounded-full mr-3"
            />
            <View className="flex-1">
              <Text className="text-[15px] font-semibold text-slate-900">
                {calendar.title}
              </Text>
              <Text className="text-xs text-slate-500">{calendar.sourceName}</Text>
            </View>
            {selected && <Ionicons name="checkmark-circle" size={20} color="#4F46E5" />}
          </Pressable>
        );
      })}

      <Text className="text-xs text-slate-500 mt-3">
        To use Google Calendar: on your iPhone open Settings, Calendar,
        Accounts, add your Google account, then pick it here (it shows as
        Gmail).
      </Text>

      <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">
        2. Sync
      </Text>
      <Pressable
        onPress={sync.syncNow}
        disabled={busy || !sync.selectedId}
        className={`rounded-2xl py-4 items-center flex-row justify-center ${busy || !sync.selectedId ? "bg-indigo-300" : "bg-indigo-600"}`}
      >
        {busy && <ActivityIndicator color="#fff" />}
        <Text className="text-white text-base font-bold ml-2">
          Sync {sync.pendingCount} pending {sync.pendingCount === 1 ? "task" : "tasks"}
        </Text>
      </Pressable>

      {sync.message && (
        <View
          className={`mt-4 rounded-2xl border px-4 py-3 ${failed ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}`}
        >
          <Text className={`text-sm ${failed ? "text-red-700" : "text-green-800"}`}>
            {sync.message}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
