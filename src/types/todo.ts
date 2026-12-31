export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export type Recurrence = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export type StatusFilter = 'active' | 'all' | 'today' | 'upcoming' | 'overdue' | 'completed';

export type SortOption = 'smart' | 'due' | 'priority' | 'created' | 'title';

export type ThemeMode = 'system' | 'light' | 'dark';

export type TaskViewMode = 'detailed' | 'compact';

export type TabId = 'tasks' | 'schedule' | 'insights' | 'settings';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  completedAt: string | null;
  pinned: boolean;
  priority: Priority;
  tagIds: string[];
  subtasks: Subtask[];
  dueAt: string | null; // ISO string
  reminderAt: string | null; // ISO string
  reminderEnabled: boolean;
  recurrence: Recurrence;
  notificationId: string | null;
  snoozeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  status: StatusFilter;
  priorities: Priority[];
  tagIds: string[];
  onlyWithReminder: boolean;
  onlyPinned: boolean;
  query: string;
  sortBy: SortOption;
}

export interface AppSettings {
  theme: ThemeMode;
  taskViewMode: TaskViewMode;
  defaultSnoozeMinutes: number;
  defaultReminderHour: number;
  defaultReminderMinute: number;
  showCompletedInLists: boolean;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
}

export interface ToastState {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; shortLabel: string; badgeEmoji: string; icon: string }
> = {
  urgent: { label: 'Urgent', shortLabel: 'Urgent', badgeEmoji: '●', icon: 'alert-circle' },
  high: { label: 'High', shortLabel: 'High', badgeEmoji: '▲', icon: 'arrow-up-circle' },
  medium: { label: 'Medium', shortLabel: 'Med', badgeEmoji: '◆', icon: 'remove-circle' },
  low: { label: 'Low', shortLabel: 'Low', badgeEmoji: '○', icon: 'arrow-down-circle' },
};

export const RECURRENCE_META: Record<Recurrence, { label: string; shortLabel: string }> = {
  none: { label: 'No repeat', shortLabel: '' },
  daily: { label: 'Every day', shortLabel: 'Daily' },
  weekdays: { label: 'Weekdays (Mon–Fri)', shortLabel: 'Weekdays' },
  weekly: { label: 'Every week', shortLabel: 'Weekly' },
  monthly: { label: 'Every month', shortLabel: 'Monthly' },
};

export const TAG_PALETTE = [
  '#007AFF', // iOS Blue
  '#5856D6', // iOS Indigo
  '#AF52DE', // iOS Purple
  '#FF2D55', // iOS Pink
  '#FF9500', // iOS Orange
  '#FFCC00', // iOS Yellow
  '#34C759', // iOS Green
  '#30B0C7', // iOS Cyan
  '#FF3B30', // iOS Red
  '#8E8E93', // iOS Gray
];

export const DEFAULT_FILTER_STATE: FilterState = {
  status: 'active',
  priorities: [],
  tagIds: [],
  onlyWithReminder: false,
  onlyPinned: false,
  query: '',
  sortBy: 'smart',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  taskViewMode: 'detailed',
  defaultSnoozeMinutes: 15,
  defaultReminderHour: 9,
  defaultReminderMinute: 0,
  showCompletedInLists: false,
  hapticsEnabled: true,
  soundEnabled: true,
};
