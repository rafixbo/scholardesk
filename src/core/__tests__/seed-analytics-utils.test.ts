import { describe, expect, it } from 'vitest';
import { analyticsSummary, searchAll } from '../analytics';
import { createSeedState } from '../seed';
import { addDays, clamp, formatDate, formatDuration, shuffle, startOfDay, uid, DAY_MS } from '../utils';

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();

describe('createSeedState', () => {
  const state = createSeedState(NOW);

  it('has 5 decks, 40+ cards, 6 notes and 10 tasks', () => {
    expect(state.decks).toHaveLength(5);
    expect(state.decks.map((d) => d.name)).toEqual(['Physics', 'Chemistry', 'Biology', 'Higher Math', 'English']);
    expect(state.cards.length).toBeGreaterThanOrEqual(40);
    expect(state.notes).toHaveLength(6);
    expect(state.tasks).toHaveLength(10);
  });

  it('has 3 mock tests with 8-10 questions and 3 attempts', () => {
    expect(state.tests).toHaveLength(3);
    for (const test of state.tests) {
      expect(test.questions.length).toBeGreaterThanOrEqual(8);
      expect(test.questions.length).toBeLessThanOrEqual(10);
    }
    expect(state.attempts).toHaveLength(3);
  });

  it('has focus sessions spanning the past 14 days', () => {
    const focus = state.sessions.filter((s) => s.mode === 'focus');
    expect(focus.length).toBeGreaterThanOrEqual(14);
    expect(Math.min(...focus.map((s) => s.startedAt))).toBeGreaterThanOrEqual(NOW - 14 * DAY_MS);
    expect(Math.max(...focus.map((s) => s.startedAt))).toBeLessThanOrEqual(NOW);
  });

  it('all ids are unique across entities and questions', () => {
    const ids = [
      ...state.decks.map((d) => d.id),
      ...state.cards.map((c) => c.id),
      ...state.notes.map((n) => n.id),
      ...state.tasks.map((t) => t.id),
      ...state.sessions.map((s) => s.id),
      ...state.tests.map((t) => t.id),
      ...state.tests.flatMap((t) => t.questions.map((q) => q.id)),
      ...state.attempts.map((a) => a.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all references are valid', () => {
    const deckIds = new Set(state.decks.map((d) => d.id));
    const testIds = new Set(state.tests.map((t) => t.id));
    expect(state.cards.every((c) => deckIds.has(c.deckId))).toBe(true);
    expect(state.attempts.every((a) => testIds.has(a.testId))).toBe(true);
    for (const deck of state.decks) {
      expect(state.cards.some((c) => c.deckId === deck.id)).toBe(true);
    }
  });

  it('mock answers are in range and attempt scores are consistent', () => {
    for (const test of state.tests) {
      for (const question of test.questions) {
        expect(question.choices.length).toBeGreaterThanOrEqual(2);
        expect(question.answerIndex).toBeGreaterThanOrEqual(0);
        expect(question.answerIndex).toBeLessThan(question.choices.length);
      }
    }
    for (const attempt of state.attempts) {
      const test = state.tests.find((t) => t.id === attempt.testId);
      expect(test).toBeDefined();
      expect(attempt.total).toBe(test?.questions.length);
      expect(attempt.answers).toHaveLength(attempt.total);
      const recomputed = attempt.answers.filter(
        (a, i) => a === test?.questions[i]?.answerIndex,
      ).length;
      expect(attempt.score).toBe(recomputed);
    }
  });

  it('cards have varied due dates and ease within SM-2 bounds', () => {
    expect(state.cards.some((c) => c.dueAt < NOW)).toBe(true);
    expect(state.cards.some((c) => c.dueAt > NOW)).toBe(true);
    expect(state.cards.every((c) => c.ease >= 1.3 && c.ease <= 2.8)).toBe(true);
  });

  it('settings are sane with a future exam date', () => {
    expect(state.version).toBe(1);
    expect(state.settings.dailyGoalCards).toBeGreaterThan(0);
    expect(state.settings.focusMinutes).toBeGreaterThan(0);
    expect(Date.parse(state.settings.examDate ?? '')).toBeGreaterThan(NOW);
  });

  it('is deterministic in structure for a fixed timestamp', () => {
    const again = createSeedState(NOW);
    expect(again.cards.map((c) => c.id)).toEqual(state.cards.map((c) => c.id));
    expect(again.sessions.map((s) => s.id)).toEqual(state.sessions.map((s) => s.id));
    expect(again).toEqual(state);
  });
});

describe('analyticsSummary', () => {
  const state = createSeedState(NOW);
  const summary = analyticsSummary(state, NOW);

  it('reports totals consistent with the state', () => {
    expect(summary.totalCards).toBe(state.cards.length);
    expect(summary.tasksTotal).toBe(state.tasks.length);
    expect(summary.tasksDone).toBe(state.tasks.filter((t) => t.done).length);
    expect(summary.dueToday).toBeGreaterThan(0);
    expect(summary.retention).toBeGreaterThan(0);
    expect(summary.retention).toBeLessThanOrEqual(1);
    expect(summary.mockAverage).toBeGreaterThan(0);
  });

  it('includes a 7 day forecast and 14 days of activity', () => {
    expect(summary.forecast).toHaveLength(7);
    expect(summary.activityLast14).toHaveLength(14);
    expect(summary.activityLast14[13]?.date).toBe('2026-12-16');
    expect(summary.activityLast14[0]?.date).toBe('2026-12-03');
    expect(summary.activityLast14.every((d) => d.focusMinutes >= 0 && d.cardsReviewed >= 0)).toBe(true);
  });

  it('reports streak and focus minutes from seed sessions', () => {
    expect(summary.streak).toBeGreaterThanOrEqual(5);
    expect(summary.weekFocusMinutes).toBeGreaterThanOrEqual(summary.todayFocusMinutes);
    expect(summary.bySubject.length).toBeGreaterThan(0);
  });
});

describe('searchAll', () => {
  const state = createSeedState(NOW);

  it('finds cards, notes, tasks and decks case-insensitively', () => {
    const results = searchAll(state, 'PHYSICS');
    expect(results.decks.map((d) => d.name)).toContain('Physics');
    expect(results.tasks.length).toBeGreaterThan(0);
    expect(results.notes.length).toBeGreaterThan(0);
  });

  it('finds cards by front, back and tags', () => {
    expect(searchAll(state, 'momentum').cards.length).toBeGreaterThan(0);
    expect(searchAll(state, 'mitochondrion').cards.length).toBeGreaterThan(0);
    expect(searchAll(state, 'calculus').cards.length).toBeGreaterThan(0);
  });

  it('returns empty results for blank or unmatched queries', () => {
    expect(searchAll(state, '   ')).toEqual({ cards: [], notes: [], tasks: [], decks: [] });
    expect(searchAll(state, 'zzzz-no-match').cards).toEqual([]);
  });
});

describe('utils', () => {
  it('clamp bounds values', () => {
    expect(clamp(5, 1, 3)).toBe(3);
    expect(clamp(-5, 1, 3)).toBe(1);
    expect(clamp(2, 1, 3)).toBe(2);
  });

  it('addDays and startOfDay behave', () => {
    expect(addDays(NOW, 1) - NOW).toBe(DAY_MS);
    const start = new Date(startOfDay(NOW));
    expect(start.getHours()).toBe(0);
    expect(start.getDate()).toBe(16);
  });

  it('formatDuration renders minutes and hours', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(95)).toBe('1h 35m');
  });

  it('formatDate includes day, month and year', () => {
    expect(formatDate(NOW)).toContain('2026');
    expect(formatDate(NOW)).toContain('16');
  });

  it('shuffle preserves elements and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    let seed = 42;
    const rng = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const out = shuffle(input, rng);
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect(shuffle(input, () => 0.999999)).toEqual(input);
  });

  it('uid generates unique prefixed ids', () => {
    const ids = new Set(Array.from({ length: 200 }, () => uid('card')));
    expect(ids.size).toBe(200);
    expect([...ids][0]).toMatch(/^card_/);
  });
});
