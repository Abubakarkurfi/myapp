import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip } from "../../../shared/components/ui";
import { useProjectForm } from "../controllers/useProjectForm";

export default function ProjectFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useProjectForm(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  async function handleSave() {
    if (await form.save()) router.back();
  }

  function handleDelete() {
    Alert.alert("Delete this project?", "Its milestones and tasks are deleted too.", [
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
    <KeyboardAvoidingView className="flex-1 bg-slate-50" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View
        className="flex-row items-center justify-between px-5 pb-3 bg-slate-50 border-b border-slate-200"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color="#334155" />
        </Pressable>
        <Text className="text-base font-bold text-slate-900">
          {form.isEditing ? "Edit project" : "New project"}
        </Text>
        <Pressable onPress={handleSave} hitSlop={10}>
          <Text className="text-base font-bold text-indigo-600">Save</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 64 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">Project name</Text>
        <TextInput
          value={form.name}
          onChangeText={form.changeName}
          placeholder="Library database schema"
          placeholderTextColor="#94A3B8"
          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-[15px] text-slate-900"
          autoFocus={!form.isEditing}
        />
        {form.errors.name && <Text className="text-sm text-red-600 mt-2">{form.errors.name}</Text>}

        <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">Course</Text>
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
        {form.errors.course && <Text className="text-sm text-red-600 mt-2">{form.errors.course}</Text>}

        {form.saveError && <Text className="text-sm text-red-600 mt-4">{form.saveError}</Text>}

        <Pressable onPress={handleSave} className="mt-8 bg-indigo-600 rounded-2xl py-4 items-center active:bg-indigo-700">
          <Text className="text-white text-base font-bold">{form.isEditing ? "Save changes" : "Add project"}</Text>
        </Pressable>

        {form.isEditing && (
          <Pressable onPress={handleDelete} className="mt-3 py-3 items-center">
            <Text className="text-red-600 text-base font-semibold">Delete project</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
