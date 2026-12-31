import {
  FilterState,
  PRIORITY_ORDER,
  Priority,
  SortOption,
  Tag,
  TodoItem,
} from '../types/todo';
import { isOverdue, isSameDay, isToday, isUpcoming, startOfDay } from './date';

export interface TaskSection {
  key: string;
  title: string;
  tone: 'danger' | 'primary' | 'neutral' | 'success';
  items: TodoItem[];
}

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  completedToday: number;
  overdue: number;
  today: number;
  urgentActive: number;
  withUpcomingReminder: number;
  completionRate: number;
  byPriority: Record<Priority, number>;
}

export function getActiveFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.priorities.length > 0) count += filters.priorities.length;
  if (filters.tagIds.length > 0) count += filters.tagIds.length;
  if (filters.onlyWithReminder) count += 1;
  if (filters.onlyPinned) count += 1;
  return count;
}

export function filterTodos(
  todos: TodoItem[],
  filters: FilterState,
  tagsById: Record<string, Tag>,
): TodoItem[] {
  const q = filters.query.trim().toLowerCase();

  return todos.filter((todo) => {
    // Status filter
    switch (filters.status) {
      case 'active':
        if (todo.completed) return false;
        break;
      case 'completed':
        if (!todo.completed) return false;
        break;
      case 'today':
        if (todo.completed) return false;
        if (!isToday(todo.dueAt) && !isToday(todo.reminderAt)) return false;
        break;
      case 'upcoming':
        if (todo.completed) return false;
        if (!isUpcoming(todo.dueAt) && !isUpcoming(todo.reminderAt)) return false;
        break;
      case 'overdue':
        if (!isOverdue(todo.dueAt || todo.reminderAt, todo.completed)) return false;
        break;
      case 'all':
        break;
    }

    // Priority filter
    if (filters.priorities.length > 0 && !filters.priorities.includes(todo.priority)) {
      return false;
    }

    // Tag filter (match any selected tag)
    if (filters.tagIds.length > 0 && !todo.tagIds.some((id) => filters.tagIds.includes(id))) {
      return false;
    }

    // Reminder toggle
    if (filters.onlyWithReminder && !(todo.reminderEnabled && todo.reminderAt)) {
      return false;
    }

    // Pinned toggle
    if (filters.onlyPinned && !todo.pinned) {
      return false;
    }

    // Search query across title, notes, subtasks, and tag names
    if (q.length > 0) {
      const inTitle = todo.title.toLowerCase().includes(q);
      const inNotes = todo.notes.toLowerCase().includes(q);
      const inSubtasks = todo.subtasks.some((s) => s.title.toLowerCase().includes(q));
      const inTags = todo.tagIds.some((id) => (tagsById[id]?.name ?? '').toLowerCase().includes(q));
      if (!inTitle && !inNotes && !inSubtasks && !inTags) {
        return false;
      }
    }

    return true;
  });
}

function getEffectiveTime(todo: TodoItem): number {
  const iso = todo.dueAt || todo.reminderAt;
  return iso ? new Date(iso).getTime() : Number.MAX_SAFE_INTEGER;
}

export function sortTodos(todos: TodoItem[], sortBy: SortOption): TodoItem[] {
  return [...todos].sort((a, b) => {
    // Completed tasks always sink when viewing mixed lists
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // Pinned tasks rise to top among active items
    if (!a.completed && a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }

    switch (sortBy) {
      case 'priority': {
        const pDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (pDiff !== 0) return pDiff;
        return getEffectiveTime(a) - getEffectiveTime(b);
      }
      case 'due': {
        const tDiff = getEffectiveTime(a) - getEffectiveTime(b);
        if (tDiff !== 0) return tDiff;
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      }
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'title':
        return a.title.localeCompare(b.title);
      case 'smart':
      default: {
        const aOverdue = isOverdue(a.dueAt || a.reminderAt, a.completed);
        const bOverdue = isOverdue(b.dueAt || b.reminderAt, b.completed);
        if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;

        const aDueToday = isToday(a.dueAt) || isToday(a.reminderAt);
        const bDueToday = isToday(b.dueAt) || isToday(b.reminderAt);
        if (aDueToday !== bDueToday) return aDueToday ? -1 : 1;

        const pDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (pDiff !== 0) return pDiff;

        return getEffectiveTime(a) - getEffectiveTime(b);
      }
    }
  });
}

export function groupTodosIntoSections(todos: TodoItem[], sortBy: SortOption): TaskSection[] {
  const sorted = sortTodos(todos, sortBy);
  const pinned: TodoItem[] = [];
  const overdue: TodoItem[] = [];
  const today: TodoItem[] = [];
  const upcoming: TodoItem[] = [];
  const anytime: TodoItem[] = [];
  const completed: TodoItem[] = [];

  for (const todo of sorted) {
    if (todo.completed) {
      completed.push(todo);
    } else if (todo.pinned) {
      pinned.push(todo);
    } else if (isOverdue(todo.dueAt || todo.reminderAt, todo.completed)) {
      overdue.push(todo);
    } else if (isToday(todo.dueAt) || isToday(todo.reminderAt)) {
      today.push(todo);
    } else if (isUpcoming(todo.dueAt) || isUpcoming(todo.reminderAt)) {
      upcoming.push(todo);
    } else {
      anytime.push(todo);
    }
  }

  const sections: TaskSection[] = [];
  if (pinned.length > 0) sections.push({ key: 'pinned', title: 'Pinned', tone: 'primary', items: pinned });
  if (overdue.length > 0) sections.push({ key: 'overdue', title: 'Overdue', tone: 'danger', items: overdue });
  if (today.length > 0) sections.push({ key: 'today', title: 'Today', tone: 'primary', items: today });
  if (upcoming.length > 0) sections.push({ key: 'upcoming', title: 'Upcoming', tone: 'neutral', items: upcoming });
  if (anytime.length > 0) sections.push({ key: 'anytime', title: 'Anytime', tone: 'neutral', items: anytime });
  if (completed.length > 0) sections.push({ key: 'completed', title: 'Completed', tone: 'success', items: completed });
  return sections;
}

export function computeTaskStats(todos: TodoItem[]): TaskStats {
  const now = Date.now();
  const todayStart = startOfDay(new Date()).getTime();
  const byPriority: Record<Priority, number> = {
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  let active = 0;
  let completed = 0;
  let completedToday = 0;
  let overdue = 0;
  let today = 0;
  let urgentActive = 0;
  let withUpcomingReminder = 0;

  for (const t of todos) {
    if (t.completed) {
      completed += 1;
      if (t.completedAt && new Date(t.completedAt).getTime() >= todayStart) {
        completedToday += 1;
      }
    } else {
      active += 1;
      byPriority[t.priority] += 1;
      if (t.priority === 'urgent') urgentActive += 1;
      if (isOverdue(t.dueAt || t.reminderAt, false)) overdue += 1;
      if (isToday(t.dueAt) || isToday(t.reminderAt)) today += 1;
      if (t.reminderEnabled && t.reminderAt && new Date(t.reminderAt).getTime() > now) {
        withUpcomingReminder += 1;
      }
    }
  }

  const total = todos.length;
  return {
    total,
    active,
    completed,
    completedToday,
    overdue,
    today,
    urgentActive,
    withUpcomingReminder,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    byPriority,
  };
}

export function getTodosForDate(todos: TodoItem[], targetDate: Date): TodoItem[] {
  return sortTodos(
    todos.filter((t) => {
      const hasDue = t.dueAt ? isSameDay(new Date(t.dueAt), targetDate) : false;
      const hasRem = t.reminderAt ? isSameDay(new Date(t.reminderAt), targetDate) : false;
      return hasDue || hasRem;
    }),
    'due',
  );
}
