import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

// A dismissible red message shown when something could not be saved.
export function ErrorBanner(props: { message: string; onDismiss: () => void }) {
  return (
    <View
      accessibilityRole="alert"
      className="flex-row items-start bg-red-600 rounded-2xl mx-4 px-4 py-3"
    >
      <Ionicons name="alert-circle" size={20} color="#fff" />
      <Text className="flex-1 ml-3 text-sm text-white">{props.message}</Text>
      <Pressable onPress={props.onDismiss} hitSlop={10} accessibilityLabel="Dismiss message">
        <Ionicons name="close" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}
