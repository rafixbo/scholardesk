import type { AppState, TaskItem } from './types';
import { dueCards } from './srs';
import { startOfDay, DAY_MS } from './utils';

export interface TaskStats {
  total: number;
  done: number;
  open: number;
  overdue: number;
  dueToday: number;
  completionRate: number;
}

export function taskStats(tasks: readonly TaskItem[], now: number): TaskStats {
  const today = startOfDay(now);
  const tomorrow = today + DAY_MS;
  let done = 0;
  let overdue = 0;
  let dueToday = 0;
  for (const t of tasks) {
    if (t.done) {
      done += 1;
    } else if (t.dueAt !== undefined) {
      if (t.dueAt < today) overdue += 1;
      else if (t.dueAt < tomorrow) dueToday += 1;
    }
  }
  return {
    total: tasks.length,
    done,
    open: tasks.length - done,
    overdue,
    dueToday,
    completionRate: tasks.length === 0 ? 0 : done / tasks.length,
  };
}

export interface TodayPlan {
  dueCount: number;
  overdueCount: number;
  tasksToday: TaskItem[];
  focusTargetMinutes: number;
  suggestedDeckId?: string;
  examDaysLeft?: number;
}

const PRIORITY_WEIGHT: Record<TaskItem['priority'], number> = { high: 0, medium: 1, low: 2 };

export function planToday(state: AppState, now: number): TodayPlan {
  const today = startOfDay(now);
  const tomorrow = today + DAY_MS;

  const due = dueCards(state.cards, now);
  const overdueCount = state.cards.filter((c) => startOfDay(c.dueAt) < today).length;

  const tasksToday = state.tasks
    .filter((t) => !t.done && (t.dueAt === undefined || t.dueAt < tomorrow))
    .sort((a, b) => {
      const p = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (p !== 0) return p;
      return (a.dueAt ?? Number.MAX_SAFE_INTEGER) - (b.dueAt ?? Number.MAX_SAFE_INTEGER);
    });

  // Deck with the most due cards is the natural suggestion.
  let suggestedDeckId: string | undefined;
  const dueByDeck = new Map<string, number>();
  for (const c of due) dueByDeck.set(c.deckId, (dueByDeck.get(c.deckId) ?? 0) + 1);
  let best = 0;
  for (const [deckId, count] of dueByDeck) {
    if (count > best) {
      best = count;
      suggestedDeckId = deckId;
    }
  }

  let examDaysLeft: number | undefined;
  if (state.settings.examDate) {
    const examTs = Date.parse(state.settings.examDate);
    if (!Number.isNaN(examTs)) {
      examDaysLeft = Math.round((startOfDay(examTs) - today) / DAY_MS);
    }
  }

  // Two focus blocks is a sane daily target; scale up a little when the
  // exam is close or the due queue is large.
  let blocks = 2;
  if (examDaysLeft !== undefined && examDaysLeft <= 30) blocks = 3;
  if (due.length > state.settings.dailyGoalCards * 2) blocks += 1;
  const focusTargetMinutes = blocks * state.settings.focusMinutes;

  const plan: TodayPlan = {
    dueCount: due.length,
    overdueCount,
    tasksToday,
    focusTargetMinutes,
  };
  if (suggestedDeckId !== undefined) plan.suggestedDeckId = suggestedDeckId;
  if (examDaysLeft !== undefined) plan.examDaysLeft = examDaysLeft;
  return plan;
}
