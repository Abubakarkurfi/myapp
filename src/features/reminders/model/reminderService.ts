// Device feature: local notifications.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { buildReminderText, getReminderTime } from "./reminderRules";

const CHANNEL_ID = "reminders";

// Call once when the app starts.
export async function configureReminders(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Deadline reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

// Asks for permission only if we do not have it yet. Returns true if allowed.
export async function ensureReminderPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// The task id is used as the notification id, so scheduling again replaces
// the old reminder and cancelling needs no extra bookkeeping.
export async function scheduleTaskReminder(task: {
  id: string;
  title: string;
  dueDate: string;
}): Promise<boolean> {
  const fireAt = getReminderTime(task.dueDate);
  await cancelTaskReminder(task.id);
  if (!fireAt) return false;

  const text = buildReminderText(task.title);
  await Notifications.scheduleNotificationAsync({
    identifier: task.id,
    content: { title: text.title, body: text.body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
      channelId: CHANNEL_ID,
    },
  });
  return true;
}

export async function cancelTaskReminder(taskId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(taskId);
}

// Lets you see a notification in a few seconds, for testing and the demo.
export async function sendTestReminder(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "CampusFlow test reminder",
      body: "Reminders are working.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CHANNEL_ID,
    },
  });
}
