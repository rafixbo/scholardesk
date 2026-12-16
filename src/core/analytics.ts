import type { AppState, Card, Deck, Note, TaskItem } from './types';
import { forecast, retentionEstimate, type ForecastDay } from './srs';
import { focusStats, streakDays } from './focus';
import { attemptStats } from './mock';
import { dateKey, startOfDay, DAY_MS } from './utils';

export interface ActivityDay {
  date: string;
  /** Focus sessions + mock attempts started that day (review proxy). */
  cardsReviewed: number;
  focusMinutes: number;
}

export interface AnalyticsSummary {
  totalCards: number;
  dueToday: number;
  retention: number;
  streak: number;
  todayFocusMinutes: number;
  weekFocusMinutes: number;
  tasksDone: number;
  tasksTotal: number;
  mockAverage: number;
  forecast: ForecastDay[];
  bySubject: { subject: string; minutes: number }[];
  activityLast14: ActivityDay[];
}

export function analyticsSummary(state: AppState, now: number): AnalyticsSummary {
  const today = startOfDay(now);
  const tomorrow = today + DAY_MS;
  const focus = focusStats(state.sessions, now);
  const attempts = attemptStats(state.attempts);

  const activityLast14: ActivityDay[] = [];
  for (let i = 13; i >= 0; i--) {
    const dayStart = today - i * DAY_MS;
    const dayEnd = dayStart + DAY_MS;
    const sessionsThatDay = state.sessions.filter(
      (s) => s.mode === 'focus' && s.startedAt >= dayStart && s.startedAt < dayEnd,
    );
    const attemptsThatDay = state.attempts.filter(
      (a) => a.startedAt >= dayStart && a.startedAt < dayEnd,
    );
    const focusMinutes = sessionsThatDay.reduce((sum, s) => {
      if (typeof s.actualMinutes === 'number') return sum + Math.max(0, s.actualMinutes);
      if (s.endedAt !== undefined) return sum + Math.max(0, (s.endedAt - s.startedAt) / 60000);
      return sum;
    }, 0);
    activityLast14.push({
      date: dateKey(dayStart),
      cardsReviewed: sessionsThatDay.length + attemptsThatDay.length,
      focusMinutes: Math.round(focusMinutes),
    });
  }

  return {
    totalCards: state.cards.length,
    dueToday: state.cards.filter((c) => c.dueAt < tomorrow).length,
    retention: retentionEstimate(state.cards),
    streak: streakDays(state.sessions, now),
    todayFocusMinutes: focus.todayMinutes,
    weekFocusMinutes: focus.weekMinutes,
    tasksDone: state.tasks.filter((t) => t.done).length,
    tasksTotal: state.tasks.length,
    mockAverage: attempts.averagePercent,
    forecast: forecast(state.cards, 7, now),
    bySubject: focus.bySubject,
    activityLast14,
  };
}

export interface SearchResults {
  cards: Card[];
  notes: Note[];
  tasks: TaskItem[];
  decks: Deck[];
}

/** Case-insensitive substring search across cards, notes, tasks and decks. */
export function searchAll(state: AppState, query: string): SearchResults {
  const q = query.trim().toLowerCase();
  if (!q) return { cards: [], notes: [], tasks: [], decks: [] };
  const has = (...parts: (string | undefined)[]): boolean =>
    parts.some((p) => p !== undefined && p.toLowerCase().includes(q));
  return {
    cards: state.cards.filter((c) => has(c.front, c.back, c.tags.join(' '))),
    notes: state.notes.filter((n) => has(n.title, n.body, n.tags.join(' '))),
    tasks: state.tasks.filter((t) => has(t.title, t.subject)),
    decks: state.decks.filter((d) => has(d.name, d.description)),
  };
}
