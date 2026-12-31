# Priozen

An advanced React Native (Expo + TypeScript) Todo & Reminder app built around **priority tags**, **multi-facet filtering**, **rich notification views**, and **direct notification actions**.

## Features

- **Tasks & Subtasks**: Create/edit tasks with notes, checklists (inline toggle & progress bar), pin/star, due dates, recurring schedules (`Daily`, `Weekdays`, `Weekly`, `Monthly`), and Undo toast on complete/delete.
- **Priority Tags & Multi-Facet Filtering**: Color-coded priorities (`Urgent`, `High`, `Medium`, `Low`), custom tags with color picker, instant search across title/notes/tags/subtasks, status tabs (`Active`, `Today`, `Overdue`, `Upcoming`, `Done`, `All`), reminders-only/pinned-only toggles, and sorting (`Smart Focus`, `Priority`, `Due`, `Recently Created`, `A–Z`).
- **Rich Reminder Notifications** (`expo-notifications`):
  - Title includes priority badge indicator (`🔴 [URGENT] ...`).
  - Subtitle summarizes due time, tags, recurrence, and snooze count.
  - Body shows subtask checklist progress (`☑ 2/3 steps • Next: ...`) plus notes preview.
  - Priority-based Android channels (`urgent`, `high`, `normal`, `low`).
  - Live **Notification Panel Preview** inside the task editor before saving.
- **Interactive Notification Actions**:
  - `✓ Done` — completes task directly (and schedules next occurrence for recurring tasks).
  - `Snooze 15m` / `Snooze 1h` — reschedules the reminder without opening the app.
  - `View Task` — opens the app directly to that task's editor.
- **Schedule View**: 16-day horizontal calendar strip with priority dots and day-level task timeline.
- **Insights View**: Completion percentage, priority distribution bars, tag breakdown, and upcoming reminder queue with quick snooze/done controls.
- **Settings**: Light / Dark / System theme, notification permission status, **Send Test Rich Notification (2s)** button, default snooze duration, sound & haptics toggles, tag manager, JSON export, clear completed, and restore sample data.
- **Offline-first persistence**: Saved locally with `@react-native-async-storage/async-storage`.

## Getting Started

```bash
npm install
npx expo start
```

- Scan the QR code with **Expo Go**, or press `a` / `i` / `w`.
- To test full Android notification channels and background action buttons on newer Expo SDKs, create a development build (`npx expo run:android` or EAS Build).

## Project Structure

- `App.tsx` — Root shell (`SafeAreaProvider`, `TodoProvider`, tabs, modal, toast)
- `src/types/todo.ts` — Domain types, priority/recurrence metadata, defaults
- `src/theme/colors.ts` — Light & Dark design tokens
- `src/services/notifications.ts` — Channels, categories/actions, rich payload builder, scheduler
- `src/services/storage.ts` — AsyncStorage persistence
- `src/context/TodoContext.tsx` — App state, notification response handling, recurring task rollover
- `src/components/` — `TaskCard`, `FilterBar`, `FilterSheet`, `TaskEditorModal`, `NotificationPreview`, `DateTimeField`, `BottomTabBar`, `UndoToast`
- `src/screens/` — `TasksScreen`, `ScheduleScreen`, `InsightsScreen`, `SettingsScreen`
