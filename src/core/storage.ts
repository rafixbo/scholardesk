import type { AppState } from './types';

export const STORAGE_KEY = 'scholardesk:v1';

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function requireArray(obj: Record<string, unknown>, key: string): unknown[] {
  const v = obj[key];
  if (!Array.isArray(v)) throw new Error(`Invalid ScholarDesk data: "${key}" must be an array.`);
  return v;
}

function validateItems(items: unknown[], key: string, fields: Record<string, string>): void {
  items.forEach((item, i) => {
    if (!isRecord(item)) throw new Error(`Invalid ScholarDesk data: ${key}[${i}] must be an object.`);
    for (const [field, type] of Object.entries(fields)) {
      const v = item[field];
      const ok =
        type === 'array' ? Array.isArray(v) : typeof v === type;
      if (!ok) {
        throw new Error(
          `Invalid ScholarDesk data: ${key}[${i}].${field} must be ${type === 'array' ? 'an array' : `a ${type}`}.`,
        );
      }
    }
  });
}

/**
 * Parse and validate an exported state. Throws an Error with a clear
 * message on malformed JSON, wrong version, or missing/invalid fields.
 */
export function importState(json: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Invalid ScholarDesk data: not valid JSON.');
  }
  if (!isRecord(parsed)) throw new Error('Invalid ScholarDesk data: root must be an object.');
  if (parsed.version !== 1) {
    throw new Error(`Invalid ScholarDesk data: unsupported version ${String(parsed.version)} (expected 1).`);
  }

  const decks = requireArray(parsed, 'decks');
  const cards = requireArray(parsed, 'cards');
  const notes = requireArray(parsed, 'notes');
  const tasks = requireArray(parsed, 'tasks');
  const sessions = requireArray(parsed, 'sessions');
  const tests = requireArray(parsed, 'tests');
  const attempts = requireArray(parsed, 'attempts');

  validateItems(decks, 'decks', { id: 'string', name: 'string', description: 'string', color: 'string', createdAt: 'number' });
  validateItems(cards, 'cards', {
    id: 'string', deckId: 'string', front: 'string', back: 'string', tags: 'array',
    dueAt: 'number', intervalDays: 'number', ease: 'number', repetitions: 'number',
    lapses: 'number', createdAt: 'number', updatedAt: 'number',
  });
  validateItems(notes, 'notes', { id: 'string', title: 'string', body: 'string', tags: 'array', createdAt: 'number', updatedAt: 'number', pinned: 'boolean' });
  validateItems(tasks, 'tasks', { id: 'string', title: 'string', priority: 'string', done: 'boolean', createdAt: 'number' });
  validateItems(sessions, 'sessions', { id: 'string', startedAt: 'number', plannedMinutes: 'number', mode: 'string', completed: 'boolean' });
  validateItems(tests, 'tests', { id: 'string', title: 'string', subject: 'string', questions: 'array', createdAt: 'number' });
  validateItems(attempts, 'attempts', {
    id: 'string', testId: 'string', startedAt: 'number', finishedAt: 'number',
    answers: 'array', score: 'number', total: 'number',
  });

  tests.forEach((test, ti) => {
    const questions = (test as Record<string, unknown>).questions as unknown[];
    validateItems(questions, `tests[${ti}].questions`, {
      id: 'string', prompt: 'string', choices: 'array', answerIndex: 'number',
    });
    questions.forEach((q, qi) => {
      const rec = q as Record<string, unknown>;
      const choices = rec.choices as unknown[];
      const answerIndex = rec.answerIndex as number;
      if (answerIndex < 0 || answerIndex >= choices.length) {
        throw new Error(
          `Invalid ScholarDesk data: tests[${ti}].questions[${qi}].answerIndex is out of range.`,
        );
      }
    });
  });

  if (!isRecord(parsed.settings)) {
    throw new Error('Invalid ScholarDesk data: "settings" must be an object.');
  }
  const s = parsed.settings;
  if (s.theme !== 'dark' && s.theme !== 'light') {
    throw new Error('Invalid ScholarDesk data: settings.theme must be "dark" or "light".');
  }
  for (const field of ['dailyGoalCards', 'focusMinutes', 'breakMinutes'] as const) {
    if (typeof s[field] !== 'number') {
      throw new Error(`Invalid ScholarDesk data: settings.${field} must be a number.`);
    }
  }
  if (typeof s.name !== 'string') {
    throw new Error('Invalid ScholarDesk data: settings.name must be a string.');
  }

  return parsed as unknown as AppState;
}

/** Load from localStorage when available; null when absent or unreadable. */
export function loadState(): AppState | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return importState(raw);
  } catch {
    return null;
  }
}

/** Persist to localStorage when available; silently no-ops otherwise. */
export function saveState(state: AppState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, exportState(state));
  } catch {
    // Storage full or unavailable: the in-memory state remains authoritative.
  }
}
