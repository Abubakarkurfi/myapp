import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { useCourseForm } from "../controllers/useCourseForm";

function FieldLabel({ text }: { text: string }) {
  return <Text className="text-sm font-semibold text-slate-700 mt-6 mb-2">{text}</Text>;
}

export default function CourseFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useCourseForm(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  async function handleSave() {
    if (await form.save()) router.back();
  }

  function handleDelete() {
    Alert.alert("Delete this course?", "This can’t be undone.", [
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
          {form.isEditing ? "Edit course" : "New course"}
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
        <FieldLabel text="Course name" />
        <TextInput
          value={form.name}
          onChangeText={form.changeName}
          placeholder="Database Systems"
          placeholderTextColor="#94A3B8"
          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-[15px] text-slate-900"
          autoFocus={!form.isEditing}
        />
        {form.errors.name && (
          <Text className="text-sm text-red-600 mt-2">{form.errors.name}</Text>
        )}

        <FieldLabel text="Course code" />
        <TextInput
          value={form.code}
          onChangeText={form.changeCode}
          placeholder="CSCI31"
          placeholderTextColor="#94A3B8"
          autoCapitalize="characters"
          className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-[15px] text-slate-900"
        />
        {form.errors.code && (
          <Text className="text-sm text-red-600 mt-2">{form.errors.code}</Text>
        )}

        <FieldLabel text="Colour" />
        <View className="flex-row flex-wrap gap-3">
          {form.colors.map((color) => (
            <Pressable
              key={color}
              onPress={() => form.setColor(color)}
              accessibilityLabel={`Colour ${color}`}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: color }}
            >
              {form.color === color && <Ionicons name="checkmark" size={20} color="#fff" />}
            </Pressable>
          ))}
        </View>

        {form.saveError && (
          <Text className="text-sm text-red-600 mt-4">{form.saveError}</Text>
        )}

        <Pressable
          onPress={handleSave}
          className="mt-8 bg-indigo-600 rounded-2xl py-4 items-center active:bg-indigo-700"
        >
          <Text className="text-white text-base font-bold">
            {form.isEditing ? "Save changes" : "Add course"}
          </Text>
        </Pressable>

        {form.isEditing && (
          <Pressable onPress={handleDelete} className="mt-3 py-3 items-center">
            <Text className="text-red-600 text-base font-semibold">Delete course</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
