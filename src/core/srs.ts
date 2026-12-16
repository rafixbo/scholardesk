import type { Card } from './types';
import { addDays, clamp, dateKey, startOfDay, DAY_MS } from './utils';

export type Grade = 0 | 1 | 2 | 3 | 4 | 5;

export const MIN_EASE = 1.3;
export const MAX_EASE = 2.8;
export const DEFAULT_EASE = 2.5;

/**
 * SM-2 style grading.
 * grade < 3  -> lapse: repetitions reset, interval 1 day, lapses + 1.
 * grade >= 3 -> intervals: 1d, 6d, then previous interval * ease.
 * Ease follows the classic SM-2 adjustment and is clamped to [1.3, 2.8].
 * Returns a new card; the input is never mutated.
 */
export function gradeCard(card: Card, grade: Grade, now: number): Card {
  const g = clamp(Math.round(grade), 0, 5);
  // Classic SM-2 ease adjustment.
  const easeDelta = 0.1 - (5 - g) * (0.08 + (5 - g) * 0.02);
  const ease = clamp(card.ease + easeDelta, MIN_EASE, MAX_EASE);

  if (g < 3) {
    return {
      ...card,
      ease,
      repetitions: 0,
      lapses: card.lapses + 1,
      intervalDays: 1,
      dueAt: addDays(now, 1),
      updatedAt: now,
    };
  }

  const repetitions = card.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = 1;
  else if (repetitions === 2) intervalDays = 6;
  else intervalDays = Math.max(1, Math.round(card.intervalDays * ease));

  return {
    ...card,
    ease,
    repetitions,
    intervalDays,
    dueAt: addDays(now, intervalDays),
    updatedAt: now,
  };
}

/** Cards due at or before `now`, oldest due first. */
export function dueCards(cards: readonly Card[], now: number): Card[] {
  return cards.filter((c) => c.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt);
}

export interface DeckStats {
  total: number;
  due: number;
  newCount: number;
  mature: number;
  retention: number;
}

/**
 * newCount: never successfully repeated (repetitions === 0 and no lapses).
 * mature: interval >= 21 days.
 * retention: see retentionEstimate, scoped to the deck.
 */
export function deckStats(cards: readonly Card[], deckId: string, now: number): DeckStats {
  const inDeck = cards.filter((c) => c.deckId === deckId);
  return {
    total: inDeck.length,
    due: inDeck.filter((c) => c.dueAt <= now).length,
    newCount: inDeck.filter((c) => c.repetitions === 0 && c.lapses === 0).length,
    mature: inDeck.filter((c) => c.intervalDays >= 21).length,
    retention: retentionEstimate(inDeck),
  };
}

/**
 * Estimated retention in [0, 1].
 * For reviewed cards (repetitions + lapses > 0) this is the share of
 * successful repetitions out of all graded outcomes, lapses included.
 * Returns 0 when nothing has been reviewed yet.
 */
export function retentionEstimate(cards: readonly Card[]): number {
  let successes = 0;
  let outcomes = 0;
  for (const c of cards) {
    successes += c.repetitions;
    outcomes += c.repetitions + c.lapses;
  }
  if (outcomes === 0) return 0;
  return clamp(successes / outcomes, 0, 1);
}

export interface ForecastDay {
  date: string;
  count: number;
}

/**
 * Due counts for the next `days` days starting today.
 * Overdue cards are counted in today's bucket.
 */
export function forecast(cards: readonly Card[], days: number, now: number): ForecastDay[] {
  const n = Math.max(0, Math.floor(days));
  const today = startOfDay(now);
  const buckets: ForecastDay[] = [];
  for (let i = 0; i < n; i++) {
    buckets.push({ date: dateKey(today + i * DAY_MS), count: 0 });
  }
  if (n === 0) return buckets;
  for (const c of cards) {
    const dueDay = startOfDay(c.dueAt);
    const offset = Math.floor((dueDay - today) / DAY_MS);
    if (offset < 0) {
      (buckets[0] as ForecastDay).count += 1;
    } else if (offset < n) {
      (buckets[offset] as ForecastDay).count += 1;
    }
  }
  return buckets;
}
