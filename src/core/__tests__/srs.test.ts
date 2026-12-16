import { describe, expect, it } from 'vitest';
import type { Card } from '../types';
import { deckStats, dueCards, forecast, gradeCard, retentionEstimate } from '../srs';
import { addDays, DAY_MS } from '../utils';

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();

function makeCard(overrides: Partial<Card> = {}): Card {
  return {
    id: 'c1', deckId: 'd1', front: 'Q', back: 'A', tags: [],
    dueAt: NOW, intervalDays: 0, ease: 2.5, repetitions: 0, lapses: 0,
    createdAt: NOW - DAY_MS, updatedAt: NOW - DAY_MS, ...overrides,
  };
}

describe('gradeCard', () => {
  it('first successful grade gives a 1 day interval', () => {
    const graded = gradeCard(makeCard(), 5, NOW);
    expect(graded.repetitions).toBe(1);
    expect(graded.intervalDays).toBe(1);
    expect(graded.dueAt).toBe(addDays(NOW, 1));
    expect(graded.updatedAt).toBe(NOW);
  });

  it('second successful grade gives a 6 day interval', () => {
    const graded = gradeCard(makeCard({ repetitions: 1, intervalDays: 1 }), 4, NOW);
    expect(graded.repetitions).toBe(2);
    expect(graded.intervalDays).toBe(6);
    expect(graded.dueAt).toBe(addDays(NOW, 6));
  });

  it('later intervals multiply by ease', () => {
    const graded = gradeCard(makeCard({ repetitions: 2, intervalDays: 6, ease: 2.5 }), 4, NOW);
    expect(graded.intervalDays).toBe(15);
  });

  it('grade 5 raises ease by 0.1', () => {
    expect(gradeCard(makeCard(), 5, NOW).ease).toBeCloseTo(2.6);
  });

  it('grade 4 leaves ease unchanged', () => {
    expect(gradeCard(makeCard(), 4, NOW).ease).toBeCloseTo(2.5);
  });

  it('grade 3 lowers ease but still counts as a repetition', () => {
    const graded = gradeCard(makeCard(), 3, NOW);
    expect(graded.ease).toBeCloseTo(2.36);
    expect(graded.repetitions).toBe(1);
    expect(graded.lapses).toBe(0);
  });

  it('grade below 3 is a lapse and resets repetitions', () => {
    const graded = gradeCard(makeCard({ repetitions: 4, intervalDays: 30, lapses: 1 }), 1, NOW);
    expect(graded.repetitions).toBe(0);
    expect(graded.lapses).toBe(2);
    expect(graded.intervalDays).toBe(1);
    expect(graded.dueAt).toBe(addDays(NOW, 1));
  });

  it('grade 0 drops ease sharply', () => {
    expect(gradeCard(makeCard(), 0, NOW).ease).toBeCloseTo(1.7);
  });

  it('ease is clamped at the maximum 2.8', () => {
    expect(gradeCard(makeCard({ ease: 2.8 }), 5, NOW).ease).toBe(2.8);
  });

  it('ease is clamped at the minimum 1.3', () => {
    expect(gradeCard(makeCard({ ease: 1.35 }), 0, NOW).ease).toBe(1.3);
  });

  it('does not mutate the input card', () => {
    const card = makeCard({ repetitions: 2, intervalDays: 6 });
    gradeCard(card, 0, NOW);
    expect(card.repetitions).toBe(2);
    expect(card.lapses).toBe(0);
  });
});

describe('dueCards and deckStats', () => {
  it('returns only due cards, oldest first', () => {
    const cards = [
      makeCard({ id: 'future', dueAt: addDays(NOW, 1) }),
      makeCard({ id: 'today', dueAt: NOW }),
      makeCard({ id: 'overdue', dueAt: addDays(NOW, -3) }),
    ];
    expect(dueCards(cards, NOW).map((c) => c.id)).toEqual(['overdue', 'today']);
  });

  it('deckStats counts total, due, new and mature', () => {
    const cards = [
      makeCard({ id: 'a', dueAt: NOW, repetitions: 0, lapses: 0, intervalDays: 0 }),
      makeCard({ id: 'b', dueAt: addDays(NOW, 2), repetitions: 5, intervalDays: 30 }),
      makeCard({ id: 'c', deckId: 'other', dueAt: NOW }),
    ];
    const stats = deckStats(cards, 'd1', NOW);
    expect(stats.total).toBe(2);
    expect(stats.due).toBe(1);
    expect(stats.newCount).toBe(1);
    expect(stats.mature).toBe(1);
  });

  it('deckStats for an unknown deck is all zeros', () => {
    expect(deckStats([makeCard()], 'nope', NOW)).toEqual({
      total: 0, due: 0, newCount: 0, mature: 0, retention: 0,
    });
  });
});

describe('retentionEstimate', () => {
  it('is 0 when nothing has been reviewed', () => {
    expect(retentionEstimate([makeCard(), makeCard({ id: 'x' })])).toBe(0);
    expect(retentionEstimate([])).toBe(0);
  });

  it('is successes over all outcomes', () => {
    const cards = [
      makeCard({ repetitions: 3, lapses: 1 }),
      makeCard({ id: 'y', repetitions: 1, lapses: 1 }),
    ];
    expect(retentionEstimate(cards)).toBeCloseTo(4 / 6);
  });
});

describe('forecast', () => {
  it('buckets overdue cards into today and counts future days', () => {
    const cards = [
      makeCard({ id: 'overdue', dueAt: addDays(NOW, -5) }),
      makeCard({ id: 'today', dueAt: NOW }),
      makeCard({ id: 'tomorrow', dueAt: addDays(NOW, 1) }),
      makeCard({ id: 'far', dueAt: addDays(NOW, 30) }),
    ];
    const result = forecast(cards, 7, NOW);
    expect(result).toHaveLength(7);
    expect(result[0]?.count).toBe(2);
    expect(result[1]?.count).toBe(1);
    expect(result.reduce((s, d) => s + d.count, 0)).toBe(3);
  });

  it('returns consecutive dates and handles zero days', () => {
    const result = forecast([], 3, NOW);
    expect(result.map((d) => d.date)).toEqual(['2026-12-16', '2026-12-17', '2026-12-18']);
    expect(forecast([], 0, NOW)).toEqual([]);
  });
});
