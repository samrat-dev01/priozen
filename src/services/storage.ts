import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, DEFAULT_SETTINGS, Tag, TodoItem } from '../types/todo';
import { DEFAULT_TAGS, createSampleTodos } from '../utils/sampleData';

const KEYS = {
  TODOS: '@priozen/todos_v1',
  TAGS: '@priozen/tags_v1',
  SETTINGS: '@priozen/settings_v1',
  INITIALIZED: '@priozen/initialized_v1',
  SEED_CLEARED_V2: '@priozen/seed_cleared_v2',
};

export interface PersistedState {
  todos: TodoItem[];
  tags: Tag[];
  settings: AppSettings;
}

const LEGACY_TAG_COLORS: Record<string, string> = {
  '#2563EB': '#007AFF',
  '#0D9488': '#30B0C7',
  '#059669': '#34C759',
  '#D97706': '#FF9500',
  '#7C3AED': '#5856D6',
  '#5D788D': '#007AFF',
  '#567568': '#30B0C7',
  '#648273': '#34C759',
  '#A68B4F': '#FF9500',
  '#7E6F8C': '#5856D6',
  '#3B6FA0': '#007AFF',
  '#2F7A6A': '#30B0C7',
  '#34855F': '#34C759',
  '#C48F29': '#FF9500',
  '#6E5E96': '#5856D6',
};

export async function loadAppState(): Promise<PersistedState> {
  try {
    const [initialized, seedCleared, todosRaw, tagsRaw, settingsRaw] = await AsyncStorage.multiGet([
      KEYS.INITIALIZED,
      KEYS.SEED_CLEARED_V2,
      KEYS.TODOS,
      KEYS.TAGS,
      KEYS.SETTINGS,
    ]);

    if (!initialized[1]) {
      // Fresh installs always start empty — sample data is strictly opt-in in __DEV__ mode.
      const seedTodos: TodoItem[] = [];
      const seedTags = DEFAULT_TAGS;
      const seedSettings = DEFAULT_SETTINGS;
      await AsyncStorage.multiSet([
        [KEYS.INITIALIZED, 'true'],
        [KEYS.SEED_CLEARED_V2, 'true'],
        [KEYS.TODOS, JSON.stringify(seedTodos)],
        [KEYS.TAGS, JSON.stringify(seedTags)],
        [KEYS.SETTINGS, JSON.stringify(seedSettings)],
      ]);
      return { todos: seedTodos, tags: seedTags, settings: seedSettings };
    }

    let todos: TodoItem[] = todosRaw[1] ? JSON.parse(todosRaw[1]) : [];

    // One-time cleanup of auto-seeded sample tasks from earlier versions
    if (!seedCleared[1]) {
      todos = todos.filter((t) => !t.id.startsWith('todo_sample_'));
      await AsyncStorage.multiSet([
        [KEYS.SEED_CLEARED_V2, 'true'],
        [KEYS.TODOS, JSON.stringify(todos)],
      ]);
    }

    const parsedTags: Tag[] = tagsRaw[1] ? JSON.parse(tagsRaw[1]) : DEFAULT_TAGS;
    const tags: Tag[] = parsedTags.map((tag) =>
      LEGACY_TAG_COLORS[tag.color] ? { ...tag, color: LEGACY_TAG_COLORS[tag.color] } : tag,
    );
    const settings: AppSettings = settingsRaw[1]
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(settingsRaw[1]) }
      : DEFAULT_SETTINGS;

    return { todos, tags, settings };
  } catch (err) {
    console.warn('Failed to load Priozen state from storage:', err);
    return {
      todos: [],
      tags: DEFAULT_TAGS,
      settings: DEFAULT_SETTINGS,
    };
  }
}

export async function saveTodos(todos: TodoItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.TODOS, JSON.stringify(todos));
  } catch (err) {
    console.warn('Failed to save todos:', err);
  }
}

export async function saveTags(tags: Tag[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.TAGS, JSON.stringify(tags));
  } catch (err) {
    console.warn('Failed to save tags:', err);
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save settings:', err);
  }
}

export async function loadDemoSeedData(): Promise<Pick<PersistedState, 'todos' | 'tags'>> {
  const seedTodos = createSampleTodos();
  const seedTags = DEFAULT_TAGS;
  await AsyncStorage.multiSet([
    [KEYS.INITIALIZED, 'true'],
    [KEYS.SEED_CLEARED_V2, 'true'],
    [KEYS.TODOS, JSON.stringify(seedTodos)],
    [KEYS.TAGS, JSON.stringify(seedTags)],
  ]);
  return { todos: seedTodos, tags: seedTags };
}

export async function clearAllTodosStorage(): Promise<void> {
  await AsyncStorage.setItem(KEYS.TODOS, JSON.stringify([]));
}
