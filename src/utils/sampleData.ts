import { Tag, TodoItem } from '../types/todo';
import { addDays, addMinutes } from './date';

export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag_work', name: 'Work', color: '#007AFF' },
  { id: 'tag_personal', name: 'Personal', color: '#30B0C7' },
  { id: 'tag_health', name: 'Health', color: '#34C759' },
  { id: 'tag_finance', name: 'Finance', color: '#FF9500' },
  { id: 'tag_errands', name: 'Errands', color: '#5856D6' },
];

export function createSampleTodos(): TodoItem[] {
  const now = new Date();
  const in2Hours = addMinutes(now, 120);
  const laterToday = new Date(now);
  laterToday.setHours(Math.min(22, Math.max(now.getHours() + 3, 18)), 30, 0, 0);

  const overdueTime = addMinutes(now, -95);
  const tomorrowMorning = addDays(now, 1);
  tomorrowMorning.setHours(9, 30, 0, 0);

  const in3Days = addDays(now, 3);
  in3Days.setHours(11, 0, 0, 0);

  const createdIso = now.toISOString();

  return [
    {
      id: 'todo_sample_1',
      title: 'Send Q4 roadmap update',
      notes: 'Include revised milestone dates and attach the budget summary PDF before leadership sync.',
      completed: false,
      completedAt: null,
      pinned: true,
      priority: 'urgent',
      tagIds: ['tag_work'],
      subtasks: [
        { id: 'sub_1', title: 'Export latest timeline', completed: true },
        { id: 'sub_2', title: 'Double-check revenue numbers', completed: true },
        { id: 'sub_3', title: 'Attach PDF & send email', completed: false },
      ],
      dueAt: in2Hours.toISOString(),
      reminderAt: in2Hours.toISOString(),
      reminderEnabled: true,
      recurrence: 'none',
      notificationId: null,
      snoozeCount: 0,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
    {
      id: 'todo_sample_2',
      title: 'Pay electricity & internet bills',
      notes: 'Auto-pay is paused on the new card — confirm receipts after paying.',
      completed: false,
      completedAt: null,
      pinned: false,
      priority: 'high',
      tagIds: ['tag_finance'],
      subtasks: [
        { id: 'sub_4', title: 'Electricity bill', completed: false },
        { id: 'sub_5', title: 'Fiber broadband', completed: false },
      ],
      dueAt: overdueTime.toISOString(),
      reminderAt: overdueTime.toISOString(),
      reminderEnabled: false,
      recurrence: 'monthly',
      notificationId: null,
      snoozeCount: 1,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
    {
      id: 'todo_sample_3',
      title: 'Evening 30-min brisk walk',
      notes: 'Stretch calves for 5 minutes afterwards and log water intake.',
      completed: false,
      completedAt: null,
      pinned: false,
      priority: 'medium',
      tagIds: ['tag_health', 'tag_personal'],
      subtasks: [],
      dueAt: laterToday.toISOString(),
      reminderAt: laterToday.toISOString(),
      reminderEnabled: true,
      recurrence: 'daily',
      notificationId: null,
      snoozeCount: 0,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
    {
      id: 'todo_sample_4',
      title: 'Pick up groceries & coffee beans',
      notes: 'Whole bean medium roast, Greek yogurt, spinach, oats, and avocados.',
      completed: false,
      completedAt: null,
      pinned: false,
      priority: 'low',
      tagIds: ['tag_errands', 'tag_personal'],
      subtasks: [
        { id: 'sub_6', title: 'Coffee beans', completed: false },
        { id: 'sub_7', title: 'Produce & greens', completed: false },
        { id: 'sub_8', title: 'Oats & yogurt', completed: false },
      ],
      dueAt: tomorrowMorning.toISOString(),
      reminderAt: tomorrowMorning.toISOString(),
      reminderEnabled: true,
      recurrence: 'none',
      notificationId: null,
      snoozeCount: 0,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
    {
      id: 'todo_sample_5',
      title: 'Book annual dental checkup',
      notes: 'Ask for an early morning slot next week.',
      completed: false,
      completedAt: null,
      pinned: false,
      priority: 'medium',
      tagIds: ['tag_health'],
      subtasks: [],
      dueAt: in3Days.toISOString(),
      reminderAt: null,
      reminderEnabled: false,
      recurrence: 'none',
      notificationId: null,
      snoozeCount: 0,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
    {
      id: 'todo_sample_6',
      title: 'Clean up inbox & archive old threads',
      notes: 'Cleared 42 newsletters and unsubscribed from unused digests.',
      completed: true,
      completedAt: addMinutes(now, -40).toISOString(),
      pinned: false,
      priority: 'low',
      tagIds: ['tag_work'],
      subtasks: [],
      dueAt: now.toISOString(),
      reminderAt: null,
      reminderEnabled: false,
      recurrence: 'weekdays',
      notificationId: null,
      snoozeCount: 0,
      createdAt: createdIso,
      updatedAt: createdIso,
    },
  ];
}
