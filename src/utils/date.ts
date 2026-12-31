import { Recurrence } from '../types/todo';

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function isToday(iso: string | null): boolean {
  if (!iso) return false;
  return isSameDay(new Date(iso), new Date());
}

export function isTomorrow(iso: string | null): boolean {
  if (!iso) return false;
  return isSameDay(new Date(iso), addDays(new Date(), 1));
}

export function isPast(iso: string | null, reference: Date = new Date()): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < reference.getTime();
}

export function isOverdue(iso: string | null, completed: boolean): boolean {
  if (!iso || completed) return false;
  return new Date(iso).getTime() < Date.now();
}

export function isUpcoming(iso: string | null): boolean {
  if (!iso) return false;
  const target = startOfDay(new Date(iso));
  const today = startOfDay(new Date());
  return target.getTime() > today.getTime();
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatDayHeader(date: Date): string {
  const today = new Date();
  if (isSameDay(date, today)) return 'Today';
  if (isSameDay(date, addDays(today, 1))) return 'Tomorrow';
  if (isSameDay(date, addDays(today, -1))) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatRelativeDateTime(iso: string | null, includeTime = true): string {
  if (!iso) return '';
  const date = new Date(iso);
  const now = new Date();
  const timeStr = includeTime ? ` at ${formatTime(date)}` : '';

  if (isSameDay(date, now)) {
    return includeTime ? `Today${timeStr}` : 'Today';
  }
  if (isSameDay(date, addDays(now, 1))) {
    return `Tomorrow${timeStr}`;
  }
  if (isSameDay(date, addDays(now, -1))) {
    return `Yesterday${timeStr}`;
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  const dateStr = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
  return `${dateStr}${timeStr}`;
}

export function formatTimeUntil(iso: string | null): string {
  if (!iso) return '';
  const diffMs = new Date(iso).getTime() - Date.now();
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 1) return diffMs >= 0 ? 'now' : 'just now';
  if (absMins < 60) return diffMs >= 0 ? `in ${absMins}m` : `${absMins}m ago`;
  const absHours = Math.round(absMins / 60);
  if (absHours < 24) return diffMs >= 0 ? `in ${absHours}h` : `${absHours}h ago`;
  const absDays = Math.round(absHours / 24);
  return diffMs >= 0 ? `in ${absDays}d` : `${absDays}d ago`;
}

export function getNextOccurrence(baseIso: string, recurrence: Recurrence): string | null {
  if (recurrence === 'none') return null;
  const now = new Date();
  const next = new Date(baseIso);

  const stepForward = () => {
    switch (recurrence) {
      case 'daily':
        next.setDate(next.getDate() + 1);
        break;
      case 'weekdays':
        next.setDate(next.getDate() + 1);
        while (next.getDay() === 0 || next.getDay() === 6) {
          next.setDate(next.getDate() + 1);
        }
        break;
      case 'weekly':
        next.setDate(next.getDate() + 7);
        break;
      case 'monthly':
        next.setMonth(next.getMonth() + 1);
        break;
    }
  };

  stepForward();
  // Ensure the next occurrence is in the future when completing late tasks
  let safety = 0;
  while (next.getTime() <= now.getTime() && safety < 400) {
    stepForward();
    safety += 1;
  }

  return next.toISOString();
}

export function getDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getGreeting(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getQuickReminderPresets(): { label: string; getDate: () => Date }[] {
  return [
    {
      label: '+15m',
      getDate: () => addMinutes(new Date(), 15),
    },
    {
      label: '+1h',
      getDate: () => addMinutes(new Date(), 60),
    },
    {
      label: 'Tonight 8 PM',
      getDate: () => {
        const d = new Date();
        d.setHours(20, 0, 0, 0);
        if (d.getTime() <= Date.now()) {
          d.setDate(d.getDate() + 1);
        }
        return d;
      },
    },
    {
      label: 'Tomorrow 9 AM',
      getDate: () => {
        const d = addDays(new Date(), 1);
        d.setHours(9, 0, 0, 0);
        return d;
      },
    },
    {
      label: 'Next Mon',
      getDate: () => {
        const d = new Date();
        const day = d.getDay();
        const diff = (8 - day) % 7 || 7;
        const mon = addDays(d, diff);
        mon.setHours(9, 0, 0, 0);
        return mon;
      },
    },
  ];
}
