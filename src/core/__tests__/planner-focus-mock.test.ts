import { describe, expect, it } from 'vitest';
import type { FocusSession, MockTest, TaskItem } from '../types';
import { planToday, taskStats } from '../planner';
import { focusStats, streakDays } from '../focus';
import { attemptStats, scoreAttempt } from '../mock';
import { createSeedState } from '../seed';
import { addDays, dateKey, DAY_MS } from '../utils';

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();

function task(overrides: Partial<TaskItem> = {}): TaskItem {
  return { id: 't1', title: 'Task', priority: 'medium', done: false, createdAt: NOW, ...overrides };
}

let sessionCounter = 0;
function session(daysAgo: number, overrides: Partial<FocusSession> = {}): FocusSession {
  const startedAt = NOW - daysAgo * DAY_MS;
  sessionCounter += 1;
  return {
    id: `s-${daysAgo}-${sessionCounter}`, startedAt, endedAt: startedAt + 25 * 60000,
    plannedMinutes: 25, actualMinutes: 25, mode: 'focus', subject: 'Physics',
    completed: true, ...overrides,
  };
}

describe('taskStats', () => {
  it('counts done, open, overdue and due today', () => {
    const tasks = [
      task({ id: 'a', done: true }),
      task({ id: 'b', dueAt: addDays(NOW, -1) }),
      task({ id: 'c', dueAt: NOW }),
      task({ id: 'd', dueAt: addDays(NOW, 2) }),
    ];
    const stats = taskStats(tasks, NOW);
    expect(stats).toMatchObject({ total: 4, done: 1, open: 3, overdue: 1, dueToday: 1 });
    expect(stats.completionRate).toBeCloseTo(0.25);
  });

  it('handles an empty list', () => {
    expect(taskStats([], NOW).completionRate).toBe(0);
  });
});

describe('planToday', () => {
  it('reports due and overdue card counts from the seed', () => {
    const state = createSeedState(NOW);
    const plan = planToday(state, NOW);
    expect(plan.dueCount).toBe(state.cards.filter((c) => c.dueAt <= NOW).length);
    expect(plan.dueCount).toBeGreaterThan(0);
    expect(plan.overdueCount).toBeGreaterThan(0);
    expect(plan.overdueCount).toBeLessThanOrEqual(plan.dueCount);
  });

  it('suggests the deck with the most due cards', () => {
    const state = createSeedState(NOW);
    const plan = planToday(state, NOW);
    expect(plan.suggestedDeckId).toBeDefined();
    expect(state.decks.some((d) => d.id === plan.suggestedDeckId)).toBe(true);
  });

  it('computes exam days left from settings', () => {
    const state = createSeedState(NOW);
    state.settings.examDate = dateKey(addDays(NOW, 40));
    expect(planToday(state, NOW).examDaysLeft).toBe(40);
  });

  it('omits examDaysLeft when no exam date is set', () => {
    const state = createSeedState(NOW);
    delete state.settings.examDate;
    expect(planToday(state, NOW).examDaysLeft).toBeUndefined();
  });

  it('lists open tasks due by today, high priority first, excluding done and future', () => {
    const state = createSeedState(NOW);
    state.tasks = [
      task({ id: 'low', priority: 'low', dueAt: NOW }),
      task({ id: 'high', priority: 'high', dueAt: addDays(NOW, -1) }),
      task({ id: 'done', priority: 'high', dueAt: NOW, done: true }),
      task({ id: 'future', priority: 'high', dueAt: addDays(NOW, 3) }),
      task({ id: 'nodate', priority: 'medium' }),
    ];
    expect(planToday(state, NOW).tasksToday.map((t) => t.id)).toEqual(['high', 'nodate', 'low']);
  });

  it('focus target is at least two focus blocks', () => {
    const state = createSeedState(NOW);
    expect(planToday(state, NOW).focusTargetMinutes).toBeGreaterThanOrEqual(2 * state.settings.focusMinutes);
  });
});

describe('streakDays', () => {
  it('counts consecutive days ending today', () => {
    expect(streakDays([session(0), session(1), session(2)], NOW)).toBe(3);
  });

  it('still counts when today has no session yet', () => {
    expect(streakDays([session(1), session(2)], NOW)).toBe(2);
  });

  it('stops at a gap', () => {
    expect(streakDays([session(0), session(2), session(3)], NOW)).toBe(1);
  });

  it('ignores breaks and incomplete sessions', () => {
    const sessions = [
      session(0, { mode: 'break' }),
      session(1, { completed: false }),
    ];
    expect(streakDays(sessions, NOW)).toBe(0);
  });

  it('is zero with no sessions', () => {
    expect(streakDays([], NOW)).toBe(0);
  });
});

describe('focusStats', () => {
  it('sums today and week minutes, ignoring breaks', () => {
    const sessions = [
      session(0),
      session(1, { actualMinutes: 50 }),
      session(10, { actualMinutes: 100 }),
      session(0, { mode: 'break', actualMinutes: 5 }),
    ];
    const stats = focusStats(sessions, NOW);
    expect(stats.todayMinutes).toBe(25);
    expect(stats.weekMinutes).toBe(75);
    expect(stats.totalSessions).toBe(3);
  });

  it('computes completion rate and subject totals', () => {
    const sessions = [
      session(0, { subject: 'Physics', actualMinutes: 25 }),
      session(0, { subject: 'Chemistry', actualMinutes: 50, completed: false }),
      session(1, { subject: 'Physics', actualMinutes: 25 }),
    ];
    const stats = focusStats(sessions, NOW);
    expect(stats.completionRate).toBeCloseTo(2 / 3);
    expect(stats.bySubject[0]).toEqual({ subject: 'Chemistry', minutes: 50 });
    expect(stats.bySubject).toContainEqual({ subject: 'Physics', minutes: 50 });
  });

  it('handles no sessions', () => {
    expect(focusStats([], NOW)).toEqual({
      todayMinutes: 0, weekMinutes: 0, totalSessions: 0, completionRate: 0, bySubject: [],
    });
  });
});

const TEST: MockTest = {
  id: 'test-1', title: 'Sample', subject: 'Physics', createdAt: NOW,
  questions: [
    { id: 'q1', prompt: '2+2?', choices: ['3', '4'], answerIndex: 1 },
    { id: 'q2', prompt: 'Sky colour?', choices: ['Blue', 'Green'], answerIndex: 0 },
    { id: 'q3', prompt: 'Water formula?', choices: ['CO2', 'H2O'], answerIndex: 1 },
  ],
};

describe('scoreAttempt', () => {
  it('scores a perfect attempt', () => {
    const attempt = scoreAttempt(TEST, [1, 0, 1], NOW);
    expect(attempt.score).toBe(3);
    expect(attempt.total).toBe(3);
    expect(attempt.testId).toBe('test-1');
    expect(attempt.finishedAt).toBe(NOW);
  });

  it('scores partial, unanswered and out-of-range answers as wrong', () => {
    expect(scoreAttempt(TEST, [1, 1], NOW).score).toBe(1);
    expect(scoreAttempt(TEST, [-1, -1, -1], NOW).score).toBe(0);
    expect(scoreAttempt(TEST, [99, 0, 1], NOW).score).toBe(2);
  });

  it('normalises answers to the question count', () => {
    expect(scoreAttempt(TEST, [1], NOW).answers).toEqual([1, -1, -1]);
  });
});

describe('attemptStats', () => {
  it('computes average, best and last percent', () => {
    const attempts = [
      { ...scoreAttempt(TEST, [1, 0, 1], NOW - DAY_MS), id: 'a1' },
      { ...scoreAttempt(TEST, [1, 1, 1], NOW), id: 'a2' },
    ];
    const stats = attemptStats(attempts);
    expect(stats.count).toBe(2);
    expect(stats.bestPercent).toBe(100);
    expect(stats.lastPercent).toBeCloseTo(200 / 3);
    expect(stats.averagePercent).toBeCloseTo((100 + 200 / 3) / 2);
    expect(stats.totalCorrect).toBe(5);
    expect(stats.totalQuestions).toBe(6);
  });

  it('handles no attempts', () => {
    expect(attemptStats([])).toMatchObject({ count: 0, averagePercent: 0, bestPercent: 0 });
  });
});
