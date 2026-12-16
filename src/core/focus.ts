import type { FocusSession } from './types';
import { startOfDay, DAY_MS } from './utils';

function sessionMinutes(s: FocusSession): number {
  if (typeof s.actualMinutes === 'number') return Math.max(0, s.actualMinutes);
  if (s.endedAt !== undefined) return Math.max(0, (s.endedAt - s.startedAt) / 60000);
  return 0;
}

/**
 * Consecutive days (ending today, or yesterday if nothing yet today)
 * with at least one completed focus session.
 */
export function streakDays(sessions: readonly FocusSession[], now: number): number {
  const days = new Set<number>();
  for (const s of sessions) {
    if (s.mode === 'focus' && s.completed) days.add(startOfDay(s.startedAt));
  }
  let cursor = startOfDay(now);
  if (!days.has(cursor)) cursor -= DAY_MS; // today not done yet: streak can still run through yesterday
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}

export interface FocusStats {
  todayMinutes: number;
  weekMinutes: number;
  totalSessions: number;
  completionRate: number;
  bySubject: { subject: string; minutes: number }[];
}

/** Focus-mode sessions only; week = last 7 days including today. */
export function focusStats(sessions: readonly FocusSession[], now: number): FocusStats {
  const focus = sessions.filter((s) => s.mode === 'focus');
  const today = startOfDay(now);
  const weekStart = today - 6 * DAY_MS;

  let todayMinutes = 0;
  let weekMinutes = 0;
  const subjectMap = new Map<string, number>();

  for (const s of focus) {
    const mins = sessionMinutes(s);
    if (startOfDay(s.startedAt) === today) todayMinutes += mins;
    if (s.startedAt >= weekStart) weekMinutes += mins;
    const rawSubject = s.subject?.trim();
    const subject = rawSubject ? rawSubject : 'General';
    subjectMap.set(subject, (subjectMap.get(subject) ?? 0) + mins);
  }

  const completed = focus.filter((s) => s.completed).length;
  return {
    todayMinutes: Math.round(todayMinutes),
    weekMinutes: Math.round(weekMinutes),
    totalSessions: focus.length,
    completionRate: focus.length === 0 ? 0 : completed / focus.length,
    bySubject: [...subjectMap.entries()]
      .map(([subject, minutes]) => ({ subject, minutes: Math.round(minutes) }))
      .sort((a, b) => b.minutes - a.minutes || a.subject.localeCompare(b.subject)),
  };
}
