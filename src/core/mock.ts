import type { MockAttempt, MockTest } from './types';
import { uid } from './utils';

/**
 * Score an attempt. `answers[i]` is the chosen choice index for question i;
 * use -1 (or omit) for unanswered. Out-of-range answers count as wrong.
 */
export function scoreAttempt(
  test: MockTest,
  answers: readonly number[],
  now: number,
  startedAt?: number,
): MockAttempt {
  const total = test.questions.length;
  let score = 0;
  const normalized: number[] = [];
  for (let i = 0; i < total; i++) {
    const a = answers[i] ?? -1;
    normalized.push(a);
    const q = test.questions[i];
    if (q && a === q.answerIndex) score += 1;
  }
  return {
    id: uid('attempt'),
    testId: test.id,
    startedAt: startedAt ?? now,
    finishedAt: now,
    answers: normalized,
    score,
    total,
  };
}

export interface AttemptStats {
  count: number;
  averagePercent: number;
  bestPercent: number;
  lastPercent: number;
  totalQuestions: number;
  totalCorrect: number;
}

export function attemptStats(attempts: readonly MockAttempt[]): AttemptStats {
  if (attempts.length === 0) {
    return { count: 0, averagePercent: 0, bestPercent: 0, lastPercent: 0, totalQuestions: 0, totalCorrect: 0 };
  }
  const percents = attempts.map((a) => (a.total === 0 ? 0 : (a.score / a.total) * 100));
  const sorted = [...attempts].sort((a, b) => a.finishedAt - b.finishedAt);
  const last = sorted[sorted.length - 1] as MockAttempt;
  return {
    count: attempts.length,
    averagePercent: percents.reduce((s, p) => s + p, 0) / percents.length,
    bestPercent: Math.max(...percents),
    lastPercent: last.total === 0 ? 0 : (last.score / last.total) * 100,
    totalQuestions: attempts.reduce((s, a) => s + a.total, 0),
    totalCorrect: attempts.reduce((s, a) => s + a.score, 0),
  };
}
