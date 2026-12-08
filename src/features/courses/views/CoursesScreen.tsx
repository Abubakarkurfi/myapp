import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCourseManager } from "../controllers/useCourseManager";

export default function CoursesScreen() {
  const { courses } = useCourseManager();
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
    >
      <Text className="text-2xl font-bold text-slate-900">My courses</Text>
      <Text className="text-[15px] text-slate-600 mt-2">
        Add the courses you take this semester. Tasks, study sessions and
        projects are filed under them.
      </Text>

      <Pressable
        onPress={() => router.push("/course-form")}
        className="mt-5 bg-indigo-600 rounded-2xl py-3 flex-row items-center justify-center active:bg-indigo-700"
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text className="text-white text-base font-bold ml-1">Add course</Text>
      </Pressable>

      {courses.length === 0 && (
        <View className="items-center mt-12 px-6">
          <Ionicons name="school-outline" size={44} color="#CBD5E1" />
          <Text className="text-base font-bold text-slate-700 mt-3">No courses yet</Text>
          <Text className="text-sm text-slate-500 text-center mt-1">
            Add your first course to start planning tasks.
          </Text>
        </View>
      )}

      {courses.map((course) => (
        <Pressable
          key={course.id}
          onPress={() =>
            router.push({ pathname: "/course-form", params: { id: course.id } })
          }
          className="mt-3 flex-row items-center bg-white border border-slate-100 rounded-2xl px-4 py-3 active:bg-slate-50"
        >
          <View
            className="w-3 h-10 rounded-full mr-3"
            style={{ backgroundColor: course.color }}
          />
          <View className="flex-1">
            <Text className="text-[15px] font-semibold text-slate-900">{course.name}</Text>
            <Text className="text-xs text-slate-500">{course.code}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>
      ))}
    </ScrollView>
  );
}
