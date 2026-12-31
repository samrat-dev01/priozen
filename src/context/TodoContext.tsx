import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, useColorScheme } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import {
  AppSettings,
  DEFAULT_FILTER_STATE,
  DEFAULT_SETTINGS,
  FilterState,
  Priority,
  Recurrence,
  Subtask,
  TabId,
  Tag,
  ToastState,
  TodoItem,
} from '../types/todo';
import { AppTheme, DARK_THEME, LIGHT_THEME } from '../theme/colors';
import { createId } from '../utils/id';
import { addMinutes, getNextOccurrence } from '../utils/date';
import { animateNextLayout } from '../utils/motion';
import {
  NOTIFICATION_ACTIONS,
  cancelTaskNotification,
  configureNotificationHandler,
  getNotificationPermissionStatus,
  requestNotificationPermissions,
  scheduleTaskReminder,
  setupNotificationInfrastructure,
} from '../services/notifications';
import {
  clearAllTodosStorage,
  loadAppState,
  loadDemoSeedData,
  saveSettings,
  saveTags,
  saveTodos,
} from '../services/storage';

export interface TodoInput {
  title: string;
  notes: string;
  priority: Priority;
  tagIds: string[];
  subtasks: Subtask[];
  dueAt: string | null;
  reminderAt: string | null;
  reminderEnabled: boolean;
  recurrence: Recurrence;
  pinned: boolean;
}

interface TodoContextValue {
  hydrated: boolean;
  theme: AppTheme;
  todos: TodoItem[];
  tags: Tag[];
  tagsById: Record<string, Tag>;
  settings: AppSettings;
  filters: FilterState;
  activeTab: TabId;
  editorVisible: boolean;
  editingTodoId: string | null;
  editorDefaultDate: string | null;
  editorInitialTitle: string;
  editorInitialPriority: Priority;
  splashVisible: boolean;
  triggerSplash: () => void;
  hideSplash: () => void;
  toast: ToastState | null;
  permissionStatus: 'granted' | 'denied' | 'undetermined' | 'unsupported';
  setActiveTab: (tab: TabId) => void;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  openNewTaskEditor: (defaultDateIso?: string | null, initialTitle?: string, initialPriority?: Priority) => void;
  openEditTaskEditor: (todoId: string) => void;
  closeEditor: () => void;
  quickAddTodo: (title: string, priority: Priority) => Promise<void>;
  saveTodo: (input: TodoInput, existingId?: string | null) => Promise<void>;
  toggleTodoComplete: (todoId: string, source?: 'ui' | 'notification') => Promise<void>;
  toggleSubtask: (todoId: string, subtaskId: string) => void;
  togglePin: (todoId: string) => void;
  snoozeTodo: (todoId: string, minutes: number, source?: 'ui' | 'notification') => Promise<void>;
  deleteTodo: (todoId: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  addTag: (name: string, color: string) => Tag | null;
  deleteTag: (tagId: string) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  refreshPermissionStatus: () => Promise<void>;
  enableNotifications: () => Promise<boolean>;
  loadDemoData: () => Promise<void>;
  clearAllTasks: () => Promise<void>;
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;
}

const TodoContext = createContext<TodoContextValue | null>(null);

configureNotificationHandler();

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [hydrated, setHydrated] = useState(false);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [activeTab, setActiveTab] = useState<TabId>('tasks');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editorDefaultDate, setEditorDefaultDate] = useState<string | null>(null);
  const [editorInitialTitle, setEditorInitialTitle] = useState('');
  const [editorInitialPriority, setEditorInitialPriority] = useState<Priority>('medium');
  const [splashVisible, setSplashVisible] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<
    'granted' | 'denied' | 'undetermined' | 'unsupported'
  >('undetermined');

  const todosRef = useRef<TodoItem[]>([]);
  const tagsRef = useRef<Record<string, Tag>>({});
  const settingsRef = useRef<AppSettings>(DEFAULT_SETTINGS);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tagsById = useMemo(() => {
    const map: Record<string, Tag> = {};
    for (const tag of tags) {
      map[tag.id] = tag;
    }
    return map;
  }, [tags]);

  todosRef.current = todos;
  tagsRef.current = tagsById;
  settingsRef.current = settings;

  const theme: AppTheme = useMemo(() => {
    if (settings.theme === 'dark') return DARK_THEME;
    if (settings.theme === 'light') return LIGHT_THEME;
    return systemScheme === 'dark' ? DARK_THEME : LIGHT_THEME;
  }, [settings.theme, systemScheme]);

  const haptic = useCallback((style: 'light' | 'medium' | 'success' = 'light') => {
    if (!settingsRef.current.hapticsEnabled || Platform.OS === 'web') return;
    if (style === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (style === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else {
      Haptics.selectionAsync().catch(() => {});
    }
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: createId('toast'),
        message,
        actionLabel,
        onAction,
      });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 4200);
    },
    [],
  );

  const refreshPermissionStatus = useCallback(async () => {
    const status = await getNotificationPermissionStatus();
    setPermissionStatus(status);
  }, []);

  const enableNotifications = useCallback(async () => {
    const granted = await requestNotificationPermissions();
    await refreshPermissionStatus();
    return granted;
  }, [refreshPermissionStatus]);

  // Initial load & notification setup
  useEffect(() => {
    let mounted = true;
    (async () => {
      await setupNotificationInfrastructure();
      const loaded = await loadAppState();
      if (!mounted) return;
      setTodos(loaded.todos);
      setTags(loaded.tags);
      setSettings(loaded.settings);
      setHydrated(true);
      await refreshPermissionStatus();
    })();
    return () => {
      mounted = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [refreshPermissionStatus]);

  // Persist changes after hydration
  useEffect(() => {
    if (hydrated) saveTodos(todos);
  }, [todos, hydrated]);

  useEffect(() => {
    if (hydrated) saveTags(tags);
  }, [tags, hydrated]);

  useEffect(() => {
    if (hydrated) saveSettings(settings);
  }, [settings, hydrated]);

  const openNewTaskEditor = useCallback(
    (defaultDateIso?: string | null, initialTitle = '', initialPriority: Priority = 'medium') => {
      haptic('light');
      setEditingTodoId(null);
      setEditorDefaultDate(defaultDateIso ?? null);
      setEditorInitialTitle(initialTitle);
      setEditorInitialPriority(initialPriority);
      setEditorVisible(true);
    },
    [haptic],
  );

  const openEditTaskEditor = useCallback(
    (todoId: string) => {
      haptic('light');
      setEditingTodoId(todoId);
      setEditorDefaultDate(null);
      setEditorInitialTitle('');
      setEditorInitialPriority('medium');
      setEditorVisible(true);
    },
    [haptic],
  );

  const closeEditor = useCallback(() => {
    setEditorVisible(false);
    setEditingTodoId(null);
    setEditorDefaultDate(null);
    setEditorInitialTitle('');
    setEditorInitialPriority('medium');
  }, []);

  const quickAddTodo = useCallback(
    async (title: string, priority: Priority) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      const newTodo: TodoItem = {
        id: createId('todo'),
        title: trimmed,
        notes: '',
        completed: false,
        completedAt: null,
        pinned: false,
        priority,
        tagIds: [],
        subtasks: [],
        dueAt: null,
        reminderAt: null,
        reminderEnabled: false,
        recurrence: 'none',
        notificationId: null,
        snoozeCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      animateNextLayout();
      setTodos((prev) => [newTodo, ...prev]);
      haptic('success');
      showToast(`Added "${trimmed}"`, 'Set reminder', () => openEditTaskEditor(newTodo.id));
    },
    [haptic, openEditTaskEditor, showToast],
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER_STATE);
  }, []);

  const saveTodo = useCallback(
    async (input: TodoInput, existingId?: string | null) => {
      const nowIso = new Date().toISOString();

      if (existingId) {
        const previous = todosRef.current.find((t) => t.id === existingId);
        if (!previous) return;

        const updated: TodoItem = {
          ...previous,
          ...input,
          title: input.title.trim(),
          notes: input.notes.trim(),
          updatedAt: nowIso,
        };

        const notifId = await scheduleTaskReminder(
          updated,
          tagsRef.current,
          settingsRef.current.soundEnabled,
        );
        updated.notificationId = notifId;

        setTodos((prev) => prev.map((t) => (t.id === existingId ? updated : t)));
        haptic('success');
        showToast(
          updated.reminderEnabled && updated.reminderAt && notifId
            ? 'Task updated & reminder set'
            : 'Task updated',
        );
      } else {
        const newTodo: TodoItem = {
          id: createId('todo'),
          title: input.title.trim(),
          notes: input.notes.trim(),
          completed: false,
          completedAt: null,
          pinned: input.pinned,
          priority: input.priority,
          tagIds: input.tagIds,
          subtasks: input.subtasks,
          dueAt: input.dueAt,
          reminderAt: input.reminderAt,
          reminderEnabled: input.reminderEnabled,
          recurrence: input.recurrence,
          notificationId: null,
          snoozeCount: 0,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const notifId = await scheduleTaskReminder(
          newTodo,
          tagsRef.current,
          settingsRef.current.soundEnabled,
        );
        newTodo.notificationId = notifId;

        setTodos((prev) => [newTodo, ...prev]);
        haptic('success');
        showToast(
          newTodo.reminderEnabled && newTodo.reminderAt && notifId
            ? 'Task added with reminder'
            : 'Task added',
        );
      }

      closeEditor();
    },
    [closeEditor, haptic, showToast],
  );

  const toggleTodoComplete = useCallback(
    async (todoId: string, source: 'ui' | 'notification' = 'ui') => {
      const target = todosRef.current.find((t) => t.id === todoId);
      if (!target) return;

      const nowIso = new Date().toISOString();

      animateNextLayout();
      if (!target.completed) {
        // Completing the task
        await cancelTaskNotification(target.notificationId);

        const completedVersion: TodoItem = {
          ...target,
          completed: true,
          completedAt: nowIso,
          notificationId: null,
          updatedAt: nowIso,
        };

        // Spawn next occurrence automatically for recurring tasks
        let spawnedNext: TodoItem | null = null;
        if (target.recurrence !== 'none') {
          const baseIso = target.reminderAt || target.dueAt || nowIso;
          const nextIso = getNextOccurrence(baseIso, target.recurrence);
          if (nextIso) {
            spawnedNext = {
              ...target,
              id: createId('todo'),
              completed: false,
              completedAt: null,
              dueAt: target.dueAt ? nextIso : null,
              reminderAt: target.reminderAt ? nextIso : null,
              reminderEnabled: Boolean(target.reminderEnabled && target.reminderAt),
              subtasks: target.subtasks.map((s) => ({ ...s, completed: false })),
              notificationId: null,
              snoozeCount: 0,
              createdAt: nowIso,
              updatedAt: nowIso,
            };
            spawnedNext.notificationId = await scheduleTaskReminder(
              spawnedNext,
              tagsRef.current,
              settingsRef.current.soundEnabled,
            );
          }
        }

        setTodos((prev) => {
          const nextList = prev.map((t) => (t.id === todoId ? completedVersion : t));
          return spawnedNext ? [spawnedNext, ...nextList] : nextList;
        });

        haptic('success');
        const spawnedId = spawnedNext?.id;
        showToast(
          spawnedNext
            ? `Done! Next ${target.recurrence} task scheduled`
            : source === 'notification'
              ? `Completed "${target.title}" from notification`
              : `Completed "${target.title}"`,
          'Undo',
          () => {
            setTodos((prev) => {
              const filtered = spawnedId ? prev.filter((t) => t.id !== spawnedId) : prev;
              return filtered.map((t) => (t.id === todoId ? { ...target, notificationId: null } : t));
            });
            scheduleTaskReminder(target, tagsRef.current, settingsRef.current.soundEnabled).then(
              (restoredNotifId) => {
                if (restoredNotifId) {
                  setTodos((prev) =>
                    prev.map((t) => (t.id === todoId ? { ...t, notificationId: restoredNotifId } : t)),
                  );
                }
              },
            );
          },
        );
      } else {
        // Reopening a completed task
        const reopened: TodoItem = {
          ...target,
          completed: false,
          completedAt: null,
          updatedAt: nowIso,
        };
        reopened.notificationId = await scheduleTaskReminder(
          reopened,
          tagsRef.current,
          settingsRef.current.soundEnabled,
        );
        setTodos((prev) => prev.map((t) => (t.id === todoId ? reopened : t)));
        haptic('light');
        showToast(`Reopened "${target.title}"`);
      }
    },
    [haptic, showToast],
  );

  const toggleSubtask = useCallback(
    (todoId: string, subtaskId: string) => {
      haptic('light');
      const target = todosRef.current.find((t) => t.id === todoId);
      if (!target) return;

      const updated: TodoItem = {
        ...target,
        subtasks: target.subtasks.map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s,
        ),
        updatedAt: new Date().toISOString(),
      };
      setTodos((prev) => prev.map((t) => (t.id === todoId ? updated : t)));

      // Refresh scheduled notification body so checklist progress stays accurate
      if (!updated.completed && updated.reminderEnabled && updated.reminderAt) {
        scheduleTaskReminder(updated, tagsRef.current, settingsRef.current.soundEnabled).then(
          (newId) => {
            setTodos((prev) =>
              prev.map((t) => (t.id === todoId ? { ...t, notificationId: newId } : t)),
            );
          },
        );
      }
    },
    [haptic],
  );

  const togglePin = useCallback(
    (todoId: string) => {
      haptic('light');
      animateNextLayout();
      setTodos((prev) =>
        prev.map((t) =>
          t.id === todoId ? { ...t, pinned: !t.pinned, updatedAt: new Date().toISOString() } : t,
        ),
      );
    },
    [haptic],
  );

  const snoozeTodo = useCallback(
    async (todoId: string, minutes: number, source: 'ui' | 'notification' = 'ui') => {
      const target = todosRef.current.find((t) => t.id === todoId);
      if (!target || target.completed) return;

      const snoozedAt = addMinutes(new Date(), minutes);
      const updated: TodoItem = {
        ...target,
        reminderAt: snoozedAt.toISOString(),
        reminderEnabled: true,
        snoozeCount: target.snoozeCount + 1,
        updatedAt: new Date().toISOString(),
      };

      updated.notificationId = await scheduleTaskReminder(
        updated,
        tagsRef.current,
        settingsRef.current.soundEnabled,
      );

      setTodos((prev) => prev.map((t) => (t.id === todoId ? updated : t)));
      haptic('medium');
      showToast(
        source === 'notification'
          ? `Snoozed "${target.title}" for ${minutes >= 60 ? `${minutes / 60}h` : `${minutes}m`}`
          : `Reminder snoozed for ${minutes >= 60 ? `${minutes / 60}h` : `${minutes}m`}`,
      );
    },
    [haptic, showToast],
  );

  const deleteTodo = useCallback(
    async (todoId: string) => {
      const target = todosRef.current.find((t) => t.id === todoId);
      if (!target) return;

      await cancelTaskNotification(target.notificationId);
      animateNextLayout();
      setTodos((prev) => prev.filter((t) => t.id !== todoId));
      if (editingTodoId === todoId) {
        closeEditor();
      }
      haptic('medium');
      showToast(`Deleted "${target.title}"`, 'Undo', () => {
        setTodos((prev) => [target, ...prev]);
        if (!target.completed && target.reminderEnabled && target.reminderAt) {
          scheduleTaskReminder(target, tagsRef.current, settingsRef.current.soundEnabled).then(
            (notifId) => {
              if (notifId) {
                setTodos((prev) =>
                  prev.map((t) => (t.id === todoId ? { ...t, notificationId: notifId } : t)),
                );
              }
            },
          );
        }
      });
    },
    [closeEditor, editingTodoId, haptic, showToast],
  );

  const clearCompleted = useCallback(async () => {
    const completedItems = todosRef.current.filter((t) => t.completed);
    if (completedItems.length === 0) return;
    await Promise.all(completedItems.map((t) => cancelTaskNotification(t.notificationId)));
    setTodos((prev) => prev.filter((t) => !t.completed));
    haptic('medium');
    showToast(`Cleared ${completedItems.length} completed task${completedItems.length === 1 ? '' : 's'}`);
  }, [haptic, showToast]);

  const addTag = useCallback(
    (name: string, color: string): Tag | null => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const newTag: Tag = { id: createId('tag'), name: trimmed, color };
      setTags((prev) => [...prev, newTag]);
      haptic('light');
      showToast(`Tag "${trimmed}" created`);
      return newTag;
    },
    [haptic, showToast],
  );

  const deleteTag = useCallback(
    (tagId: string) => {
      setTags((prev) => prev.filter((tag) => tag.id !== tagId));
      setTodos((prev) =>
        prev.map((t) => ({ ...t, tagIds: t.tagIds.filter((id) => id !== tagId) })),
      );
      setFilters((prev) => ({ ...prev, tagIds: prev.tagIds.filter((id) => id !== tagId) }));
      haptic('light');
    },
    [haptic],
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const loadDemoData = useCallback(async () => {
    if (!__DEV__) return;
    await Promise.all(todosRef.current.map((t) => cancelTaskNotification(t.notificationId)));
    const fresh = await loadDemoSeedData();
    animateNextLayout();
    setTodos(fresh.todos);
    setTags(fresh.tags);
    setFilters(DEFAULT_FILTER_STATE);
    haptic('success');
    showToast('Demo data loaded');
  }, [haptic, showToast]);

  const clearAllTasks = useCallback(async () => {
    await Promise.all(todosRef.current.map((t) => cancelTaskNotification(t.notificationId)));
    await clearAllTodosStorage();
    animateNextLayout();
    setTodos([]);
    setFilters(DEFAULT_FILTER_STATE);
    haptic('medium');
    showToast('All tasks cleared');
  }, [haptic, showToast]);

  // Handle interactive notification actions (Done / Snooze / Open Task)
  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data as
        | { taskId?: string; type?: string }
        | undefined;
      const taskId = data?.taskId;
      if (!taskId) return;

      const actionId = response.actionIdentifier;
      if (actionId === NOTIFICATION_ACTIONS.MARK_DONE) {
        toggleTodoComplete(taskId, 'notification');
      } else if (actionId === NOTIFICATION_ACTIONS.SNOOZE_15) {
        snoozeTodo(taskId, 15, 'notification');
      } else if (actionId === NOTIFICATION_ACTIONS.SNOOZE_60) {
        snoozeTodo(taskId, 60, 'notification');
      } else {
        // DEFAULT_ACTION_IDENTIFIER or OPEN_TASK
        setActiveTab('tasks');
        openEditTaskEditor(taskId);
      }
    },
    [openEditTaskEditor, snoozeTodo, toggleTodoComplete],
  );

  useEffect(() => {
    if (Platform.OS === 'web' || !hydrated) return;

    const sub = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);

    // Handle cold-start notification tap
    Notifications.getLastNotificationResponseAsync()
      .then((last) => {
        if (last) {
          handleNotificationResponse(last);
        }
      })
      .catch(() => {});

    return () => {
      sub.remove();
    };
  }, [hydrated, handleNotificationResponse]);

  const triggerSplash = useCallback(() => setSplashVisible(true), []);
  const hideSplash = useCallback(() => setSplashVisible(false), []);

  const value: TodoContextValue = {
    hydrated,
    theme,
    todos,
    tags,
    tagsById,
    settings,
    filters,
    activeTab,
    editorVisible,
    editingTodoId,
    editorDefaultDate,
    editorInitialTitle,
    editorInitialPriority,
    splashVisible,
    triggerSplash,
    hideSplash,
    toast,
    permissionStatus,
    setActiveTab,
    setFilters,
    resetFilters,
    openNewTaskEditor,
    openEditTaskEditor,
    closeEditor,
    quickAddTodo,
    saveTodo,
    toggleTodoComplete,
    toggleSubtask,
    togglePin,
    snoozeTodo,
    deleteTodo,
    clearCompleted,
    addTag,
    deleteTag,
    updateSettings,
    refreshPermissionStatus,
    enableNotifications,
    loadDemoData,
    clearAllTasks,
    showToast,
    dismissToast,
  };

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos(): TodoContextValue {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error('useTodos must be used inside TodoProvider');
  return ctx;
}
