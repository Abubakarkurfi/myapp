import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip } from "../../../shared/components/ui";
import { formatShortDate, formatTime } from "../../../shared/utils/date";
import { useSessionForm } from "../controllers/useSessionForm";

function FieldLabel({ text }: { text: string }) {
  return (
    <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">
      {text}
    </Text>
  );
}

export default function SessionFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useSessionForm(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [openPicker, setOpenPicker] = useState<"date" | "time" | null>(null);

  const startsAt = new Date(form.startsAt);

  async function handleSave() {
    if (await form.save()) router.back();
  }

  function handleDelete() {
    Alert.alert("Delete this session?", "This can’t be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void form.remove().then((removed) => {
            if (removed) router.back();
          });
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        className="flex-row items-center justify-between px-5 pb-3 bg-slate-50 border-b border-slate-200"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color="#334155" />
        </Pressable>
        <Text className="text-base font-bold text-slate-900">
          {form.isEditing ? "Edit session" : "New session"}
        </Text>
        <Pressable onPress={handleSave} hitSlop={10}>
          <Text className="text-base font-bold text-indigo-600">Save</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 64 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          value={form.subject}
          onChangeText={form.changeSubject}
          placeholder="What will you study?"
          placeholderTextColor="#94A3B8"
          className="text-2xl font-bold text-slate-900 mt-6"
          multiline
          autoFocus={!form.isEditing}
        />
        {form.errors.subject && (
          <Text className="text-sm text-red-600 mt-1">{form.errors.subject}</Text>
        )}

        <FieldLabel text="Course" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {form.courses.map((course) => (
            <Chip
              key={course.id}
              label={course.code}
              dotColor={course.color}
              active={form.courseId === course.id}
              onPress={() => form.changeCourse(course.id)}
            />
          ))}
        </ScrollView>
        {form.errors.course && (
          <Text className="text-sm text-red-600 mt-2">{form.errors.course}</Text>
        )}

        <Pressable onPress={() => router.push("/courses")} className="mt-2 py-1">
          <Text className="text-sm font-semibold text-indigo-600">
            Add or edit courses
          </Text>
        </Pressable>

        <FieldLabel text="Starts" />
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setOpenPicker(openPicker === "date" ? null : "date")}
            className="flex-1 flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3"
          >
            <Ionicons name="calendar-outline" size={18} color="#4F46E5" />
            <Text className="ml-2 text-[15px] font-semibold text-slate-800">
              {formatShortDate(form.startsAt)}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setOpenPicker(openPicker === "time" ? null : "time")}
            className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3"
          >
            <Ionicons name="time-outline" size={18} color="#4F46E5" />
            <Text className="ml-2 text-[15px] font-semibold text-slate-800">
              {formatTime(form.startsAt)}
            </Text>
          </Pressable>
        </View>

        {openPicker !== null && (
          <DateTimePicker
            value={startsAt}
            mode={openPicker}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_event, selected) => {
              if (Platform.OS === "android") setOpenPicker(null);
              if (selected) form.setStartsAt(selected.toISOString());
            }}
          />
        )}

        <FieldLabel text="Length (minutes)" />
        <TextInput
          value={form.durationText}
          onChangeText={form.changeDuration}
          keyboardType="number-pad"
          placeholder="60"
          placeholderTextColor="#94A3B8"
          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-[15px] text-slate-900"
        />
        {form.errors.duration && (
          <Text className="text-sm text-red-600 mt-2">{form.errors.duration}</Text>
        )}

        {form.saveError && (
          <Text className="text-sm text-red-600 mt-4">{form.saveError}</Text>
        )}

        <Pressable
          onPress={handleSave}
          className="mt-8 bg-indigo-600 rounded-2xl py-4 items-center active:bg-indigo-700"
        >
          <Text className="text-white text-base font-bold">
            {form.isEditing ? "Save changes" : "Add session"}
          </Text>
        </Pressable>

        {form.isEditing && (
          <Pressable onPress={handleDelete} className="mt-3 py-3 items-center">
            <Text className="text-red-600 text-base font-semibold">Delete session</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
