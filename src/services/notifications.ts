import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  PRIORITY_META,
  Priority,
  RECURRENCE_META,
  Tag,
  TodoItem,
} from '../types/todo';
import { formatRelativeDateTime } from '../utils/date';

export const NOTIFICATION_CATEGORY_ID = 'priozen_task_reminder';

export const NOTIFICATION_ACTIONS = {
  MARK_DONE: 'PRIOZEN_MARK_DONE',
  SNOOZE_15: 'PRIOZEN_SNOOZE_15',
  SNOOZE_60: 'PRIOZEN_SNOOZE_60',
  OPEN_TASK: 'PRIOZEN_OPEN_TASK',
} as const;

export const ANDROID_CHANNELS: Record<Priority, string> = {
  urgent: 'priozen_urgent',
  high: 'priozen_high',
  medium: 'priozen_normal',
  low: 'priozen_low',
};

const CHANNEL_COLOR: Record<Priority, string> = {
  urgent: '#FF3B30',
  high: '#FF9500',
  medium: '#007AFF',
  low: '#34C759',
};

export interface RichNotificationPreviewData {
  title: string;
  subtitle: string;
  body: string;
  channelId: string;
  accentColor: string;
  actions: { id: string; label: string }[];
}

/**
 * Configure foreground presentation behavior so reminders show a banner,
 * appear in the notification list, and play sound even while the app is open.
 */
export function configureNotificationHandler(): void {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    }),
  });
}

const readyChannels = new Set<string>();

/**
 * Register priority-based Android channels and interactive notification action buttons.
 * Isolated per call so if Expo Go rejects custom channel fields, categories and
 * default-channel local notifications still work reliably.
 */
export async function setupNotificationInfrastructure(): Promise<void> {
  if (Platform.OS === 'web') return;

  if (Platform.OS === 'android') {
    const channelConfigs: { id: string; config: Notifications.NotificationChannelInput }[] = [
      {
        id: ANDROID_CHANNELS.urgent,
        config: {
          name: 'Urgent Reminders',
          description: 'Time-critical Priozen tasks with max priority alerts',
          importance: Notifications.AndroidImportance.MAX,
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        },
      },
      {
        id: ANDROID_CHANNELS.high,
        config: {
          name: 'High Priority Reminders',
          description: 'Important task reminders',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        },
      },
      {
        id: ANDROID_CHANNELS.medium,
        config: {
          name: 'Standard Reminders',
          description: 'Regular Priozen todo notifications',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        },
      },
      {
        id: ANDROID_CHANNELS.low,
        config: {
          name: 'Low Priority Reminders',
          description: 'Gentle reminders for low priority tasks',
          importance: Notifications.AndroidImportance.LOW,
          showBadge: true,
        },
      },
    ];

    for (const ch of channelConfigs) {
      try {
        await Notifications.setNotificationChannelAsync(ch.id, ch.config);
        readyChannels.add(ch.id);
      } catch (err) {
        // Fallback: try minimal channel config (older/Expo Go Android builds)
        try {
          await Notifications.setNotificationChannelAsync(ch.id, {
            name: ch.config.name,
            importance: ch.config.importance,
          });
          readyChannels.add(ch.id);
        } catch {
          console.warn(`Channel "${ch.id}" unavailable; will use default channel.`, err);
        }
      }
    }
  }

  try {
    await Notifications.setNotificationCategoryAsync(NOTIFICATION_CATEGORY_ID, [
      {
        identifier: NOTIFICATION_ACTIONS.MARK_DONE,
        buttonTitle: '✓ Done',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: NOTIFICATION_ACTIONS.SNOOZE_15,
        buttonTitle: 'Snooze 15m',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: NOTIFICATION_ACTIONS.SNOOZE_60,
        buttonTitle: 'Snooze 1h',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: NOTIFICATION_ACTIONS.OPEN_TASK,
        buttonTitle: 'View Task',
        options: {
          opensAppToForeground: true,
        },
      },
    ]);
  } catch (err) {
    console.warn('Notification category setup skipped:', err);
  }
}

export async function getNotificationPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined' | 'unsupported'> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const settings = await Notifications.getPermissionsAsync();
    return settings.status;
  } catch {
    return 'unsupported';
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return true;
    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    return requested.status === 'granted';
  } catch (err) {
    console.warn('Failed to request notification permissions:', err);
    return false;
  }
}

/**
 * Build a rich, scannable notification view so the user understands the task,
 * its urgency, schedule, tags, subtask progress, and notes right from the shade.
 */
export function buildRichNotificationContent(
  todo: Pick<
    TodoItem,
    'id' | 'title' | 'notes' | 'priority' | 'tagIds' | 'subtasks' | 'reminderAt' | 'dueAt' | 'recurrence' | 'snoozeCount'
  >,
  tagsById: Record<string, Tag>,
): RichNotificationPreviewData {
  const meta = PRIORITY_META[todo.priority];
  const title = `${meta.badgeEmoji} [${meta.label.toUpperCase()}] ${todo.title.trim() || 'Untitled Task'}`;

  const subtitleParts: string[] = [];
  if (todo.reminderAt || todo.dueAt) {
    subtitleParts.push(formatRelativeDateTime(todo.reminderAt || todo.dueAt));
  }
  const tagNames = todo.tagIds
    .map((id) => tagsById[id]?.name)
    .filter((name): name is string => Boolean(name));
  if (tagNames.length > 0) {
    subtitleParts.push(tagNames.slice(0, 2).join(', '));
  }
  if (todo.recurrence !== 'none') {
    subtitleParts.push(`↻ ${RECURRENCE_META[todo.recurrence].shortLabel}`);
  }
  if (todo.snoozeCount > 0) {
    subtitleParts.push(`Snoozed ×${todo.snoozeCount}`);
  }
  const subtitle = subtitleParts.join(' • ') || 'Priozen Reminder';

  const bodyLines: string[] = [];

  if (todo.subtasks.length > 0) {
    const doneCount = todo.subtasks.filter((s) => s.completed).length;
    const nextPending = todo.subtasks.find((s) => !s.completed);
    const checklistLine = nextPending
      ? `☑ ${doneCount}/${todo.subtasks.length} steps • Next: ${nextPending.title}`
      : `☑ All ${todo.subtasks.length} steps done`;
    bodyLines.push(checklistLine);
  }

  const trimmedNotes = todo.notes.trim();
  if (trimmedNotes.length > 0) {
    const clipped = trimmedNotes.length > 140 ? `${trimmedNotes.slice(0, 137)}…` : trimmedNotes;
    bodyLines.push(clipped);
  }

  if (bodyLines.length === 0) {
    bodyLines.push('Tap View Task for full details, or mark it done right from here.');
  }

  return {
    title,
    subtitle,
    body: bodyLines.join('\n'),
    channelId: ANDROID_CHANNELS[todo.priority],
    accentColor: CHANNEL_COLOR[todo.priority],
    actions: [
      { id: NOTIFICATION_ACTIONS.MARK_DONE, label: '✓ Done' },
      { id: NOTIFICATION_ACTIONS.SNOOZE_15, label: 'Snooze 15m' },
      { id: NOTIFICATION_ACTIONS.SNOOZE_60, label: 'Snooze 1h' },
    ],
  };
}

function getAndroidPriority(priority: Priority): Notifications.AndroidNotificationPriority {
  switch (priority) {
    case 'urgent':
      return Notifications.AndroidNotificationPriority.MAX;
    case 'high':
      return Notifications.AndroidNotificationPriority.HIGH;
    case 'medium':
      return Notifications.AndroidNotificationPriority.DEFAULT;
    case 'low':
      return Notifications.AndroidNotificationPriority.LOW;
  }
}

export async function cancelTaskNotification(notificationId: string | null): Promise<void> {
  if (Platform.OS === 'web' || !notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Notification may already have fired or been removed
  }
}

export async function scheduleTaskReminder(
  todo: TodoItem,
  tagsById: Record<string, Tag>,
  soundEnabled = true,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  if (todo.notificationId) {
    await cancelTaskNotification(todo.notificationId);
  }

  if (todo.completed || !todo.reminderEnabled || !todo.reminderAt) {
    return null;
  }

  const triggerDate = new Date(todo.reminderAt);
  if (Number.isNaN(triggerDate.getTime()) || triggerDate.getTime() <= Date.now() + 1500) {
    return null;
  }

  const hasPerm = await requestNotificationPermissions();
  if (!hasPerm) return null;

  const preview = buildRichNotificationContent(todo, tagsById);
  const resolvedChannel =
    Platform.OS === 'android' && readyChannels.has(preview.channelId)
      ? preview.channelId
      : undefined;

  const content: Notifications.NotificationContentInput = {
    title: preview.title,
    subtitle: preview.subtitle,
    body: preview.body,
    sound: soundEnabled ? 'default' : false,
    color: preview.accentColor,
    priority: getAndroidPriority(todo.priority),
    categoryIdentifier: NOTIFICATION_CATEGORY_ID,
    threadIdentifier: 'priozen_reminders',
    autoDismiss: true,
    data: {
      taskId: todo.id,
      priority: todo.priority,
      type: 'task_reminder',
    },
    ...(Platform.OS === 'ios'
      ? {
          interruptionLevel:
            todo.priority === 'urgent'
              ? 'timeSensitive'
              : todo.priority === 'high'
                ? 'active'
                : 'passive',
        }
      : {}),
  };

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(resolvedChannel ? { channelId: resolvedChannel } : {}),
      },
    });
    return id;
  } catch (err) {
    // Fallback without custom channelId/category in restricted Expo Go environments
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: preview.title,
          subtitle: preview.subtitle,
          body: preview.body,
          sound: soundEnabled ? 'default' : false,
          data: {
            taskId: todo.id,
            priority: todo.priority,
            type: 'task_reminder',
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
      return id;
    } catch (fallbackErr) {
      console.warn('Failed to schedule task reminder:', err, fallbackErr);
      return null;
    }
  }
}

export async function sendTestRichNotification(
  sampleTodo: TodoItem,
  tagsById: Record<string, Tag>,
  delaySeconds = 2,
): Promise<{ ok: boolean; message: string }> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      message: 'Local push notifications require Android or iOS (Expo Go or a development build).',
    };
  }

  const granted = await requestNotificationPermissions();
  if (!granted) {
    return {
      ok: false,
      message: 'Notification permission is denied. Enable it in your device Settings to test reminders.',
    };
  }

  const preview = buildRichNotificationContent(sampleTodo, tagsById);
  const resolvedChannel =
    Platform.OS === 'android' && readyChannels.has(preview.channelId)
      ? preview.channelId
      : undefined;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: preview.title,
        subtitle: preview.subtitle,
        body: preview.body,
        sound: 'default',
        color: preview.accentColor,
        priority: getAndroidPriority(sampleTodo.priority),
        categoryIdentifier: NOTIFICATION_CATEGORY_ID,
        threadIdentifier: 'priozen_reminders',
        data: {
          taskId: sampleTodo.id,
          priority: sampleTodo.priority,
          type: 'test_reminder',
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, delaySeconds),
        ...(resolvedChannel ? { channelId: resolvedChannel } : {}),
      },
    });
    return {
      ok: true,
      message: `Test notification scheduled! Check your notification shade in ~${delaySeconds}s.`,
    };
  } catch (err) {
    // Fallback without custom channelId for Expo Go compatibility
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: preview.title,
          subtitle: preview.subtitle,
          body: preview.body,
          sound: 'default',
          data: {
            taskId: sampleTodo.id,
            priority: sampleTodo.priority,
            type: 'test_reminder',
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.max(1, delaySeconds),
        },
      });
      return {
        ok: true,
        message: `Test notification scheduled (default channel) in ~${delaySeconds}s!`,
      };
    } catch (fallbackErr) {
      return {
        ok: false,
        message: `Could not schedule test notification: ${fallbackErr instanceof Error ? fallbackErr.message : err instanceof Error ? err.message : 'Unknown error'}`,
      };
    }
  }
}
