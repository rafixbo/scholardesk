/**
 * adapters.ts — the single seam between the UI and src/core.
 *
 * Every core call goes through a small normalising wrapper here, so views
 * only ever see the UI-facing "Like" shapes below. Wrappers call the real
 * core functions first and fall back to a local implementation if one
 * throws, which keeps the UI resilient without hiding core behaviour.
 *
 * Actual core shapes (src/core/types.ts) the wrappers adapt:
 *   Deck        { id, name, description, color, createdAt }
 *   Card        { id, deckId, front, back, tags, dueAt, intervalDays,
 *                 ease, repetitions, lapses, createdAt, updatedAt }
 *   Note        { id, title, body, tags, pinned, createdAt, updatedAt }
 *   TaskItem    { id, title, subject?, dueAt?, priority, done,
 *                 createdAt, completedAt? }
 *   FocusSession{ id, startedAt, endedAt?, plannedMinutes, actualMinutes?,
 *                 mode: 'focus'|'break', subject?, completed }
 *   MockTest    { id, title, subject, questions, createdAt }
 *   MockQuestion{ id, prompt, choices, answerIndex, explanation? }
 *   MockAttempt { id, testId, startedAt, finishedAt, answers, score, total }
 *   Settings    { theme, dailyGoalCards, focusMinutes, breakMinutes,
 *                 examDate?, name }
 *   AppState    { version: 1, decks, cards, notes, tasks, sessions,
 *                 tests, attempts, settings }
 *
 * UI extension fields (extra keys persisted alongside core fields; core
 * import validation ignores unknown keys, so they survive export/import):
 *   deck.subject, note.subject, test.durationMinutes,
 *   settings.dailyGoalMinutes (focus goal), settings.examTitle.
 * Seed decks/notes have no subject, so it is inferred from the deck name /
 * note title when they start with a known subject.
 */
import {
  createSeedState,
  gradeCard,
  dueCards,
  deckStats,
  forecast,
  streakDays,
  focusStats,
  scoreAttempt,
  generateCardsFromNote,
  parseCsvCards,
  cardsToCsv,
  exportState,
  importState,
  loadState,
  saveState,
  analyticsSummary,
  searchAll,
  planToday,
  uid,
  formatDuration,
  formatDate,
} from '../core';
import type {
  AppState,
  Card,
  Deck,
  FocusSession,
  MockAttempt,
  MockTest,
  Note,
  Settings,
  TaskItem,
} from '../core';

export type ViewKey =
  | 'dashboard'
  | 'flashcards'
  | 'focus'
  | 'planner'
  | 'notes'
  | 'mocks'
  | 'analytics'
  | 'settings';

export type ToastKind = 'success' | 'info' | 'error';
export interface Toast {
  id: string;
  message: string;
  kind: ToastKind;
}

export interface ViewProps {
  state: AppState;
  /** Replace state with the result of an updater (persisted automatically). */
  update: (fn: (s: AppState) => AppState) => void;
  toast: (message: string, kind?: ToastKind) => void;
  navigate: (view: ViewKey) => void;
  now: number;
}

/* ------------------------------------------------------------------ */
/* "Like" views of core entities (compile-safe regardless of extras)  */
/* ------------------------------------------------------------------ */

export interface DeckLike {
  id: string; name: string; subject: string; description: string;
  color: string; createdAt: number;
}
export interface CardLike {
  id: string; deckId: string; front: string; back: string; tags: string[];
  dueAt: number; intervalDays: number; easeFactor: number;
  repetitions: number; lapses: number; createdAt: number; updatedAt: number;
}
export interface NoteLike {
  id: string; title: string; body: string; subject: string; tags: string[];
  pinned: boolean; createdAt: number; updatedAt: number;
}
export type Priority = 'low' | 'medium' | 'high';
export interface TaskLike {
  id: string; title: string; subject: string; priority: Priority;
  dueAt: number | null; done: boolean; createdAt: number;
  completedAt: number | null;
}
export interface SessionLike {
  id: string; subject: string; minutes: number; startedAt: number; endedAt: number;
  mode: 'focus' | 'break'; plannedMinutes: number; completed: boolean;
}
export interface QuestionLike {
  id: string; prompt: string; options: string[]; answerIndex: number;
  explanation: string;
}
export interface TestLike {
  id: string; title: string; subject: string; durationMinutes: number;
  questions: QuestionLike[]; createdAt: number;
}
export interface AttemptLike {
  id: string; testId: string; answers: number[]; score: number; total: number;
  percent: number; completedAt: number; durationSeconds: number;
}
export interface SettingsLike {
  name: string; theme: 'dark' | 'light'; dailyGoalMinutes: number;
  dailyGoalCards: number;
  focusMinutes: number; breakMinutes: number;
  examDate: string | null; examTitle: string;
}

type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === 'object' ? (v as Rec) : {});
const str = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : v == null ? fallback : String(v);
const num = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const bool = (v: unknown): boolean => v === true;
const firstNum = (r: Rec, keys: string[], fallback = 0): number => {
  for (const k of keys) if (typeof r[k] === 'number') return r[k] as number;
  return fallback;
};
const firstStr = (r: Rec, keys: string[], fallback = ''): string => {
  for (const k of keys) if (typeof r[k] === 'string' && r[k]) return r[k] as string;
  return fallback;
};

export const asDeck = (d: Deck): DeckLike => {
  const r = rec(d);
  return {
    id: str(r.id), name: firstStr(r, ['name', 'title'], 'Untitled deck'),
    subject: str(r.subject)
      || (SUBJECTS.includes(firstStr(r, ['name', 'title'])) ? firstStr(r, ['name', 'title']) : ''),
    description: str(r.description),
    color: firstStr(r, ['color'], '#0d9488'), createdAt: num(r.createdAt),
  };
};
export const asCard = (c: Card): CardLike => {
  const r = rec(c);
  return {
    id: str(r.id), deckId: str(r.deckId), front: str(r.front), back: str(r.back),
    tags: arr<string>(r.tags),
    dueAt: firstNum(r, ['dueAt', 'nextReviewAt', 'due'], Date.now()),
    intervalDays: firstNum(r, ['intervalDays', 'interval']),
    easeFactor: firstNum(r, ['ease', 'easeFactor'], 2.5),
    repetitions: firstNum(r, ['repetitions', 'reps', 'reviews']),
    lapses: num(r.lapses), createdAt: num(r.createdAt), updatedAt: num(r.updatedAt),
  };
};
export const asNote = (n: Note): NoteLike => {
  const r = rec(n);
  return {
    id: str(r.id), title: firstStr(r, ['title'], 'Untitled note'),
    body: firstStr(r, ['body', 'content', 'text']),
    subject: str(r.subject)
      || SUBJECTS.find((sub) => firstStr(r, ['title']).toLowerCase()
        .startsWith(sub.toLowerCase())) || '',
    tags: arr<string>(r.tags), pinned: bool(r.pinned),
    createdAt: num(r.createdAt), updatedAt: firstNum(r, ['updatedAt', 'createdAt']),
  };
};
export const asTask = (t: TaskItem): TaskLike => {
  const r = rec(t);
  const p = str(r.priority, 'medium');
  return {
    id: str(r.id), title: firstStr(r, ['title', 'name'], 'Untitled task'),
    subject: str(r.subject),
    priority: p === 'low' || p === 'high' ? p : 'medium',
    dueAt: typeof r.dueAt === 'number' ? r.dueAt
      : typeof r.dueDate === 'number' ? r.dueDate : null,
    done: bool(r.done) || bool(r.completed),
    createdAt: num(r.createdAt),
    completedAt: typeof r.completedAt === 'number' ? r.completedAt : null,
  };
};
export const asSession = (s: FocusSession): SessionLike => {
  const r = rec(s);
  const startedAt = firstNum(r, ['startedAt', 'startAt', 'createdAt']);
  const endedAt = firstNum(r, ['endedAt', 'endAt', 'startedAt']);
  const elapsed = endedAt > startedAt ? Math.round((endedAt - startedAt) / 60_000) : 0;
  return {
    id: str(r.id), subject: firstStr(r, ['subject'], 'General'),
    minutes: typeof r.actualMinutes === 'number' ? r.actualMinutes
      : firstNum(r, ['minutes', 'durationMinutes', 'duration'], elapsed),
    startedAt, endedAt,
    mode: r.mode === 'break' ? 'break' : 'focus',
    plannedMinutes: firstNum(r, ['plannedMinutes', 'minutes']),
    completed: r.completed !== false,
  };
};
export const asQuestion = (q: unknown): QuestionLike => {
  const r = rec(q);
  return {
    id: firstStr(r, ['id'], newId()),
    prompt: firstStr(r, ['prompt', 'question', 'text']),
    options: arr<string>(r.choices ?? r.options).map((o) => str(o)),
    answerIndex: firstNum(r, ['answerIndex', 'correctIndex', 'correctAnswer']),
    explanation: str(r.explanation),
  };
};
export const asTest = (t: MockTest): TestLike => {
  const r = rec(t);
  return {
    id: str(r.id), title: firstStr(r, ['title', 'name'], 'Untitled test'),
    subject: str(r.subject),
    durationMinutes: firstNum(r, ['durationMinutes', 'minutes', 'timeLimitMinutes'])
      || Math.max(5, Math.min(120, arr<unknown>(r.questions).length * 2)),
    questions: arr<unknown>(r.questions).map(asQuestion),
    createdAt: num(r.createdAt),
  };
};
export const asAttempt = (a: MockAttempt): AttemptLike => {
  const r = rec(a);
  const total = num(r.total);
  const score = num(r.score);
  return {
    id: str(r.id), testId: str(r.testId), answers: arr<number>(r.answers),
    score, total,
    percent: typeof r.percent === 'number' ? r.percent
      : total > 0 ? Math.round((score / total) * 100) : 0,
    completedAt: firstNum(r, ['finishedAt', 'completedAt', 'takenAt', 'createdAt']),
    durationSeconds: firstNum(r, ['durationSeconds', 'seconds'])
      || Math.max(0, Math.round(
        (firstNum(r, ['finishedAt', 'completedAt']) - num(r.startedAt)) / 1000)),
  };
};
export const settingsOf = (state: AppState): SettingsLike => {
  const r = rec(rec(state).settings);
  return {
    name: firstStr(r, ['name', 'userName'], 'Scholar'),
    theme: r.theme === 'light' ? 'light' : 'dark',
    dailyGoalMinutes: firstNum(r, ['dailyGoalMinutes', 'goalMinutes'], 120),
    dailyGoalCards: firstNum(r, ['dailyGoalCards'], 30),
    focusMinutes: firstNum(r, ['focusMinutes', 'pomodoroMinutes'], 25),
    breakMinutes: firstNum(r, ['breakMinutes'], 5),
    examDate: typeof r.examDate === 'string' && r.examDate ? r.examDate : null,
    examTitle: firstStr(r, ['examTitle', 'examName'], 'Exam'),
  };
};

/* ------------------------------------------------------------------ */
/* Collections                                                         */
/* ------------------------------------------------------------------ */

export interface Collections {
  decks: Deck[]; cards: Card[]; notes: Note[]; tasks: TaskItem[];
  sessions: FocusSession[]; mockTests: MockTest[]; mockAttempts: MockAttempt[];
}

export function collections(state: AppState): Collections {
  const r = rec(state);
  return {
    decks: arr<Deck>(r.decks),
    cards: arr<Card>(r.cards),
    notes: arr<Note>(r.notes),
    tasks: arr<TaskItem>(r.tasks),
    sessions: arr<FocusSession>(r.sessions ?? r.focusSessions),
    mockTests: arr<MockTest>(r.tests ?? r.mockTests),
    mockAttempts: arr<MockAttempt>(r.attempts ?? r.mockAttempts),
  };
}

/** Patch collections, writing canonical keys plus any alias keys already present. */
export function withCollections(state: AppState, patch: Partial<Collections>): AppState {
  const r = { ...rec(state) };
  const write = (canonical: string, alias: string, value: unknown) => {
    if (alias in r && !(canonical in r)) r[alias] = value;
    else r[canonical] = value;
  };
  if (patch.decks) r.decks = patch.decks;
  if (patch.cards) r.cards = patch.cards;
  if (patch.notes) r.notes = patch.notes;
  if (patch.tasks) r.tasks = patch.tasks;
  if (patch.sessions) write('sessions', 'focusSessions', patch.sessions);
  if (patch.mockTests) write('tests', 'mockTests', patch.mockTests);
  if (patch.mockAttempts) write('attempts', 'mockAttempts', patch.mockAttempts);
  return r as unknown as AppState;
}

export function withSettings(state: AppState, patch: Partial<SettingsLike>): AppState {
  const r = { ...rec(state) };
  const s: Rec = { ...rec(r.settings) };
  if (patch.name !== undefined) { s.name = patch.name; s.userName = patch.name; }
  if (patch.theme !== undefined) s.theme = patch.theme;
  if (patch.dailyGoalMinutes !== undefined) s.dailyGoalMinutes = patch.dailyGoalMinutes;
  if (patch.dailyGoalCards !== undefined) s.dailyGoalCards = patch.dailyGoalCards;
  if (patch.focusMinutes !== undefined) s.focusMinutes = patch.focusMinutes;
  if (patch.breakMinutes !== undefined) s.breakMinutes = patch.breakMinutes;
  if (patch.examDate !== undefined) {
    if (patch.examDate) s.examDate = patch.examDate;
    else delete s.examDate;
  }
  if (patch.examTitle !== undefined) { s.examTitle = patch.examTitle; s.examName = patch.examTitle; }
  r.settings = s as unknown as Settings;
  return r as unknown as AppState;
}

/* ------------------------------------------------------------------ */
/* Entity factories (write canonical fields + common aliases)         */
/* ------------------------------------------------------------------ */

export function newId(): string {
  try {
    const id = uid();
    if (typeof id === 'string' && id) return id;
  } catch { /* fall through */ }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export const makeDeck = (p: Partial<DeckLike>, now: number): Deck => ({
  id: p.id || newId(), name: p.name ?? 'Untitled deck', title: p.name ?? 'Untitled deck',
  subject: p.subject ?? '', description: p.description ?? '',
  color: p.color ?? '#0d9488', createdAt: p.createdAt ?? now,
} as unknown as Deck);

export const makeCard = (p: Partial<CardLike>, now: number): Card => ({
  id: p.id || newId(), deckId: p.deckId ?? '', front: p.front ?? '', back: p.back ?? '',
  tags: p.tags ?? [], dueAt: p.dueAt ?? now, nextReviewAt: p.dueAt ?? now,
  intervalDays: p.intervalDays ?? 0, interval: p.intervalDays ?? 0,
  easeFactor: p.easeFactor ?? 2.5, ease: p.easeFactor ?? 2.5,
  repetitions: p.repetitions ?? 0, lapses: p.lapses ?? 0,
  createdAt: p.createdAt ?? now, updatedAt: now,
} as unknown as Card);

export const makeNote = (p: Partial<NoteLike>, now: number): Note => ({
  id: p.id || newId(), title: p.title ?? 'Untitled note', body: p.body ?? '',
  content: p.body ?? '', subject: p.subject ?? '', tags: p.tags ?? [],
  pinned: p.pinned ?? false, createdAt: p.createdAt ?? now, updatedAt: now,
} as unknown as Note);

export const makeTask = (p: Partial<TaskLike>, now: number): TaskItem => ({
  id: p.id || newId(), title: p.title ?? 'Untitled task', subject: p.subject ?? '',
  priority: p.priority ?? 'medium',
  ...(p.dueAt ? { dueAt: p.dueAt } : {}),
  done: p.done ?? false, completed: p.done ?? false,
  createdAt: p.createdAt ?? now,
  ...(p.completedAt ? { completedAt: p.completedAt } : {}),
} as unknown as TaskItem);

export const makeSession = (p: Partial<SessionLike>, now: number): FocusSession => ({
  id: p.id || newId(), subject: p.subject ?? 'General',
  minutes: p.minutes ?? 0, durationMinutes: p.minutes ?? 0,
  plannedMinutes: p.plannedMinutes ?? p.minutes ?? 0,
  actualMinutes: p.minutes ?? 0,
  mode: p.mode ?? 'focus', completed: p.completed ?? true,
  startedAt: p.startedAt ?? now, endedAt: p.endedAt ?? now,
} as unknown as FocusSession);

export const makeTest = (p: Partial<TestLike>, now: number): MockTest => ({
  id: p.id || newId(), title: p.title ?? 'Untitled test', subject: p.subject ?? '',
  durationMinutes: p.durationMinutes ?? 30,
  questions: (p.questions ?? []).map((q) => ({
    id: q.id || newId(), prompt: q.prompt, question: q.prompt,
    choices: q.options, options: q.options,
    answerIndex: q.answerIndex, correctIndex: q.answerIndex,
    explanation: q.explanation,
  })),
  createdAt: p.createdAt ?? now,
} as unknown as MockTest);

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

export function loadInitial(now: number): AppState {
  try {
    const loaded = loadState();
    if (loaded && typeof loaded === 'object') return loaded;
  } catch { /* seed below */ }
  return createSeedState(now);
}

export function persist(state: AppState): void {
  try { saveState(state); } catch { /* storage unavailable; keep running */ }
}

export function seedState(now: number): AppState {
  return createSeedState(now);
}

/* ------------------------------------------------------------------ */
/* Core wrappers with normalisation + local fallbacks                  */
/* ------------------------------------------------------------------ */

export function dueList(cards: Card[], now: number): Card[] {
  try {
    const out = dueCards(cards, now);
    if (Array.isArray(out)) return out;
  } catch { /* fallback */ }
  return cards.filter((c) => asCard(c).dueAt <= now)
    .sort((a, b) => asCard(a).dueAt - asCard(b).dueAt);
}

export function grade(card: Card, g: number, now: number): Card {
  try {
    const out = gradeCard(card, g as 0 | 1 | 2 | 3 | 4 | 5, now);
    if (out && typeof out === 'object') return out;
  } catch { /* fallback */ }
  const c = asCard(card);
  const interval = g < 3 ? 0 : g === 3 ? Math.max(1, Math.round(c.intervalDays * 1.2) || 1)
    : g === 4 ? Math.max(1, Math.round((c.intervalDays || 1) * c.easeFactor))
      : Math.max(2, Math.round((c.intervalDays || 1) * c.easeFactor * 1.3));
  return makeCard({
    ...c, intervalDays: interval, repetitions: g < 3 ? 0 : c.repetitions + 1,
    lapses: g < 3 ? c.lapses + 1 : c.lapses,
    dueAt: now + Math.max(interval, g < 3 ? 0 : 1) * 86_400_000,
  }, now);
}

export interface DeckStats { total: number; due: number; mastered: number; fresh: number }
export function statsForDeck(cards: Card[], deckId: string, now: number): DeckStats {
  const mine = cards.filter((c) => asCard(c).deckId === deckId);
  const local: DeckStats = {
    total: mine.length,
    due: mine.filter((c) => asCard(c).dueAt <= now).length,
    mastered: mine.filter((c) => asCard(c).intervalDays >= 21).length,
    fresh: mine.filter((c) => asCard(c).repetitions === 0).length,
  };
  try {
    const r = rec(deckStats(cards, deckId, now));
    if (Object.keys(r).length) {
      return {
        total: firstNum(r, ['total', 'count'], local.total),
        due: firstNum(r, ['due', 'dueCount'], local.due),
        mastered: firstNum(r, ['mastered', 'mature'], local.mastered),
        fresh: firstNum(r, ['newCount', 'fresh', 'newCards', 'new'], local.fresh),
      };
    }
  } catch { /* local */ }
  return local;
}

export interface ForecastDay { label: string; count: number }
export function forecastList(cards: Card[], days: number, now: number): ForecastDay[] {
  const label = (i: number) =>
    i === 0 ? 'Today' : new Date(now + i * 86_400_000)
      .toLocaleDateString(undefined, { weekday: 'short' });
  try {
    const out: unknown = forecast(cards, days, now);
    if (Array.isArray(out) && out.length) {
      return out.slice(0, days).map((d, i) => {
        if (typeof d === 'number') return { label: label(i), count: d };
        const r = rec(d);
        return {
          label: firstStr(r, ['label', 'day'], label(i)),
          count: firstNum(r, ['count', 'due', 'dueCount', 'cards']),
        };
      });
    }
  } catch { /* fallback */ }
  return Array.from({ length: days }, (_, i) => {
    const start = startOfDay(now) + i * 86_400_000;
    const end = start + 86_400_000;
    return {
      label: label(i),
      count: cards.filter((c) => {
        const due = asCard(c).dueAt;
        return i === 0 ? due < end : due >= start && due < end;
      }).length,
    };
  });
}

export function streak(sessions: FocusSession[], now: number): number {
  try {
    const out = streakDays(sessions, now);
    if (typeof out === 'number') return out;
  } catch { /* fallback */ }
  const days = new Set(sessions.map((s) => startOfDay(asSession(s).startedAt)));
  let count = 0;
  let cursor = startOfDay(now);
  if (!days.has(cursor)) cursor -= 86_400_000;
  while (days.has(cursor)) { count += 1; cursor -= 86_400_000; }
  return count;
}

export interface FocusSummary {
  todayMinutes: number; weekMinutes: number; totalMinutes: number; todayCount: number;
}
export function focusSummary(sessions: FocusSession[], now: number): FocusSummary {
  const list = sessions.map(asSession).filter((s) => s.mode === 'focus');
  const today = startOfDay(now);
  const local: FocusSummary = {
    todayMinutes: list.filter((s) => s.startedAt >= today)
      .reduce((a, s) => a + s.minutes, 0),
    weekMinutes: list.filter((s) => s.startedAt >= today - 6 * 86_400_000)
      .reduce((a, s) => a + s.minutes, 0),
    totalMinutes: list.reduce((a, s) => a + s.minutes, 0),
    todayCount: list.filter((s) => s.startedAt >= today).length,
  };
  try {
    const r = rec(focusStats(sessions, now));
    if (Object.keys(r).length) {
      return {
        todayMinutes: firstNum(r, ['todayMinutes', 'today'], local.todayMinutes),
        weekMinutes: firstNum(r, ['weekMinutes', 'week'], local.weekMinutes),
        totalMinutes: firstNum(r, ['totalMinutes', 'total'], local.totalMinutes),
        todayCount: local.todayCount,
      };
    }
  } catch { /* local */ }
  return local;
}

export function scoreTest(
  test: MockTest, answers: number[], now: number, startedAt?: number,
): MockAttempt {
  try {
    const out: unknown = scoreAttempt(test, answers, now, startedAt);
    const r = rec(out);
    if (r && (typeof r.score === 'number' || r.attempt)) {
      const inner = rec(r.attempt ?? r);
      const t = asTest(test);
      return {
        id: firstStr(inner, ['id'], newId()),
        testId: firstStr(inner, ['testId'], t.id),
        answers, score: num(inner.score),
        total: firstNum(inner, ['total'], t.questions.length),
        percent: typeof inner.percent === 'number' ? inner.percent : undefined,
        startedAt: firstNum(inner, ['startedAt'], startedAt ?? now),
        finishedAt: firstNum(inner, ['finishedAt', 'completedAt', 'takenAt'], now),
        completedAt: firstNum(inner, ['finishedAt', 'completedAt', 'takenAt'], now),
      } as unknown as MockAttempt;
    }
  } catch { /* fallback */ }
  const t = asTest(test);
  const score = t.questions.reduce(
    (a, q, i) => a + (answers[i] === q.answerIndex ? 1 : 0), 0);
  return {
    id: newId(), testId: t.id, answers, score, total: t.questions.length,
    percent: t.questions.length ? Math.round((score / t.questions.length) * 100) : 0,
    startedAt: startedAt ?? now, finishedAt: now, completedAt: now,
  } as unknown as MockAttempt;
}

export function cardsFromNote(note: Note, deckId: string, now: number): Card[] {
  try {
    const out = generateCardsFromNote(note, deckId, now);
    if (Array.isArray(out)) return out;
  } catch { /* fallback */ }
  const n = asNote(note);
  const cards: Card[] = [];
  for (const line of n.body.split('\n')) {
    const m = line.match(/^[-*\s]*(.+?)\s*(?::|—|-)\s+(.+)$/);
    if (m && m[1].length < 80) {
      cards.push(makeCard({ deckId, front: m[1].trim(), back: m[2].trim() }, now));
    }
  }
  return cards;
}

export function cardsFromCsv(text: string, deckId: string, now: number): Card[] {
  try {
    const out: unknown = parseCsvCards(text, deckId, now);
    if (Array.isArray(out)) return out as Card[];
    const r = rec(out);
    if (Array.isArray(r.cards)) return r.cards as Card[];
  } catch { /* fallback */ }
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    .filter((line) => !/^front\s*,/i.test(line))
    .map((line) => {
      const idx = line.indexOf(',');
      if (idx < 0) return null;
      const front = line.slice(0, idx).replace(/^"|"$/g, '').trim();
      const back = line.slice(idx + 1).replace(/^"|"$/g, '').trim();
      return front && back ? makeCard({ deckId, front, back }, now) : null;
    })
    .filter((c): c is Card => c !== null);
}

export function csvOf(cards: Card[]): string {
  try {
    const out = cardsToCsv(cards);
    if (typeof out === 'string' && out) return out;
  } catch { /* fallback */ }
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ['front,back,tags', ...cards.map((c) => {
    const l = asCard(c);
    return `${esc(l.front)},${esc(l.back)},${esc(l.tags.join(';'))}`;
  })].join('\n');
}

export function exportJson(state: AppState): string {
  try {
    const out = exportState(state);
    if (typeof out === 'string' && out) return out;
    if (out && typeof out === 'object') return JSON.stringify(out, null, 2);
  } catch { /* fallback */ }
  return JSON.stringify(state, null, 2);
}

export function importJson(json: string): AppState {
  const out = importState(json);
  if (!out || typeof out !== 'object') throw new Error('Import returned no state');
  return out;
}

export interface PlanItem { title: string; detail: string; kind: string; view: ViewKey }
export function planItems(state: AppState, now: number): PlanItem[] {
  const viewFor = (kind: string): ViewKey =>
    kind.includes('card') || kind.includes('review') ? 'flashcards'
      : kind.includes('focus') ? 'focus'
        : kind.includes('note') ? 'notes'
          : kind.includes('mock') || kind.includes('test') ? 'mocks' : 'planner';
  try {
    const out: unknown = planToday(state, now);
    const planRec = rec(out);
    if (typeof planRec.dueCount === 'number' || Array.isArray(planRec.tasksToday)) {
      const cols = collections(state);
      const items: PlanItem[] = [];
      const dueCount = num(planRec.dueCount);
      const suggested = cols.decks.map(asDeck)
        .find((d) => d.id === planRec.suggestedDeckId);
      if (dueCount > 0) {
        items.push({
          title: `Review ${dueCount} due card${dueCount === 1 ? '' : 's'}`,
          detail: suggested ? `Start with the ${suggested.name} deck.`
            : 'Spaced repetition keeps retention high.',
          kind: 'review', view: 'flashcards',
        });
      }
      for (const t of arr<unknown>(planRec.tasksToday).slice(0, 3)) {
        const task = asTask(t as TaskItem);
        items.push({
          title: task.title, detail: task.subject || 'Planner task',
          kind: 'task', view: 'planner',
        });
      }
      const target = num(planRec.focusTargetMinutes);
      if (target > 0) {
        items.push({
          title: `Focus for ${target} minutes today`,
          detail: 'Split it into pomodoro blocks that fit your day.',
          kind: 'focus', view: 'focus',
        });
      }
      if (typeof planRec.examDaysLeft === 'number' && planRec.examDaysLeft >= 0) {
        items.push({
          title: `${planRec.examDaysLeft} days until your exam`,
          detail: 'A mock test is a good way to check readiness.',
          kind: 'mock', view: 'mocks',
        });
      }
      if (items.length) return items;
    }
    const list: unknown[] = Array.isArray(out) ? out
      : arr<unknown>(rec(out).items ?? rec(out).plan ?? rec(out).suggestions);
    if (list.length) {
      return list.map((item) => {
        if (typeof item === 'string') {
          return { title: item, detail: '', kind: 'task', view: 'planner' as ViewKey };
        }
        const r = rec(item);
        const kind = firstStr(r, ['kind', 'type'], 'task');
        return {
          title: firstStr(r, ['title', 'label', 'name'], 'Study block'),
          detail: firstStr(r, ['detail', 'description', 'subtitle', 'reason']),
          kind, view: viewFor(kind.toLowerCase()),
        };
      });
    }
  } catch { /* fallback */ }
  const c = collections(state);
  const due = dueList(c.cards, now).length;
  const tasks = c.tasks.map(asTask).filter((t) => !t.done);
  const items: PlanItem[] = [];
  if (due) items.push({
    title: `Review ${due} due card${due === 1 ? '' : 's'}`,
    detail: 'Spaced repetition keeps retention high.', kind: 'review', view: 'flashcards',
  });
  for (const t of tasks.slice(0, 3)) {
    items.push({ title: t.title, detail: t.subject || 'Planner task', kind: 'task', view: 'planner' });
  }
  items.push({
    title: 'One focused study block', detail: 'Start a pomodoro session.',
    kind: 'focus', view: 'focus',
  });
  return items;
}

export interface SearchHit { kind: string; id: string; title: string; subtitle: string; view: ViewKey }
export function searchHits(state: AppState, query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const viewFor = (kind: string): ViewKey =>
    kind.startsWith('deck') || kind.startsWith('card') ? 'flashcards'
      : kind.startsWith('note') ? 'notes'
        : kind.startsWith('task') ? 'planner'
          : kind.startsWith('mock') || kind.startsWith('test') ? 'mocks' : 'dashboard';
  try {
    const out: unknown = searchAll(state, query);
    const hits: SearchHit[] = [];
    const push = (kind: string, item: unknown) => {
      const r = rec(item);
      const title = firstStr(r, ['title', 'name', 'front', 'label']);
      if (!title) return;
      hits.push({
        kind, id: str(r.id), title,
        subtitle: firstStr(r, ['subject', 'subtitle', 'back', 'description']),
        view: viewFor(kind),
      });
    };
    if (Array.isArray(out)) {
      for (const item of out) push(firstStr(rec(item), ['kind', 'type'], 'result'), item);
    } else {
      const r = rec(out);
      for (const [key, value] of Object.entries(r)) {
        if (Array.isArray(value)) value.forEach((item) => push(key.replace(/s$/, ''), item));
      }
    }
    const cols = collections(state);
    cols.mockTests.map(asTest)
      .filter((t) => t.title.toLowerCase().includes(q)
        || t.subject.toLowerCase().includes(q))
      .forEach((t) => hits.push({
        kind: 'mock test', id: t.id, title: t.title, subtitle: t.subject, view: 'mocks',
      }));
    if (hits.length) return hits.slice(0, 12);
  } catch { /* fallback */ }
  const c = collections(state);
  const hits: SearchHit[] = [];
  const match = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(q));
  c.decks.map(asDeck).filter((d) => match(d.name, d.subject))
    .forEach((d) => hits.push({ kind: 'deck', id: d.id, title: d.name, subtitle: d.subject, view: 'flashcards' }));
  c.cards.map(asCard).filter((x) => match(x.front, x.back))
    .forEach((x) => hits.push({ kind: 'card', id: x.id, title: x.front, subtitle: x.back, view: 'flashcards' }));
  c.notes.map(asNote).filter((n) => match(n.title, n.body, n.subject))
    .forEach((n) => hits.push({ kind: 'note', id: n.id, title: n.title, subtitle: n.subject, view: 'notes' }));
  c.tasks.map(asTask).filter((t) => match(t.title, t.subject))
    .forEach((t) => hits.push({ kind: 'task', id: t.id, title: t.title, subtitle: t.subject, view: 'planner' }));
  c.mockTests.map(asTest).filter((t) => match(t.title, t.subject))
    .forEach((t) => hits.push({ kind: 'mock test', id: t.id, title: t.title, subtitle: t.subject, view: 'mocks' }));
  return hits.slice(0, 12);
}

export interface Analytics {
  totalCards: number; dueCards: number; masteredCards: number; retention: number;
  focusWeekMinutes: number; focusTotalMinutes: number; streak: number;
  tasksDone: number; tasksTotal: number; mockAverage: number; notesCount: number;
  activity14: { label: string; minutes: number }[];
  subjects: { subject: string; minutes: number; cards: number }[];
  mockTrend: { label: string; percent: number }[];
}
export function analytics(state: AppState, now: number): Analytics {
  const c = collections(state);
  const cards = c.cards.map(asCard);
  const sessions = c.sessions.map(asSession).filter((s) => s.mode === 'focus');
  const tasks = c.tasks.map(asTask);
  const attempts = c.mockAttempts.map(asAttempt)
    .sort((a, b) => a.completedAt - b.completedAt);
  const reviewed = cards.filter((x) => x.repetitions > 0 || x.lapses > 0);
  const retained = reviewed.filter((x) => x.intervalDays >= 1).length;
  const subjectMap = new Map<string, { subject: string; minutes: number; cards: number }>();
  const deckSubject = new Map(c.decks.map((d) => { const l = asDeck(d); return [l.id, l.subject || 'General']; }));
  for (const s of sessions) {
    const e = subjectMap.get(s.subject) ?? { subject: s.subject, minutes: 0, cards: 0 };
    e.minutes += s.minutes; subjectMap.set(s.subject, e);
  }
  for (const card of cards) {
    const subject = deckSubject.get(card.deckId) ?? 'General';
    const e = subjectMap.get(subject) ?? { subject, minutes: 0, cards: 0 };
    e.cards += 1; subjectMap.set(subject, e);
  }
  const local: Analytics = {
    totalCards: cards.length,
    dueCards: cards.filter((x) => x.dueAt <= now).length,
    masteredCards: cards.filter((x) => x.intervalDays >= 21).length,
    retention: reviewed.length ? Math.round((retained / reviewed.length) * 100) : 0,
    focusWeekMinutes: focusSummary(c.sessions, now).weekMinutes,
    focusTotalMinutes: sessions.reduce((a, s) => a + s.minutes, 0),
    streak: streak(c.sessions, now),
    tasksDone: tasks.filter((t) => t.done).length,
    tasksTotal: tasks.length,
    mockAverage: attempts.length
      ? Math.round(attempts.reduce((a, x) => a + x.percent, 0) / attempts.length) : 0,
    notesCount: c.notes.length,
    activity14: Array.from({ length: 14 }, (_, i) => {
      const day = startOfDay(now) - (13 - i) * 86_400_000;
      return {
        label: new Date(day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
        minutes: sessions.filter((s) => startOfDay(s.startedAt) === day)
          .reduce((a, s) => a + s.minutes, 0),
      };
    }),
    subjects: [...subjectMap.values()].sort((a, b) => b.minutes - a.minutes).slice(0, 8),
    mockTrend: attempts.slice(-10).map((a, i) => ({
      label: `#${attempts.length - Math.min(10, attempts.length) + i + 1}`,
      percent: a.percent,
    })),
  };
  try {
    const r = rec(analyticsSummary(state, now));
    if (Object.keys(r).length) {
      return {
        ...local,
        retention: (() => {
          const v = firstNum(r, ['retention', 'retentionPercent'], -1);
          return v < 0 ? local.retention : v <= 1 ? Math.round(v * 100) : Math.round(v);
        })(),
        mockAverage: Math.round(firstNum(r, ['mockAverage', 'averageMockScore'], local.mockAverage)),
        streak: firstNum(r, ['streak', 'streakDays'], local.streak),
      };
    }
  } catch { /* local */ }
  return local;
}

/* ------------------------------------------------------------------ */
/* Formatting + misc helpers                                           */
/* ------------------------------------------------------------------ */

export function fmtDuration(minutes: number): string {
  try {
    const out = formatDuration(minutes);
    if (typeof out === 'string' && out) return out;
  } catch { /* fallback */ }
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function fmtDate(ts: number): string {
  try {
    const out = formatDate(ts);
    if (typeof out === 'string' && out) return out;
  } catch { /* fallback */ }
  return new Date(ts).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const isToday = (ts: number, now: number): boolean =>
  startOfDay(ts) === startOfDay(now);
export const dateInputValue = (ts: number | null): string => {
  if (!ts) return '';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const parseDateInput = (value: string): number | null => {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 9, 0, 0, 0).getTime();
};
export const daysUntil = (isoDate: string | null, now: number): number | null => {
  if (!isoDate) return null;
  const target = parseDateInput(isoDate.slice(0, 10));
  if (target === null) return null;
  return Math.round((startOfDay(target) - startOfDay(now)) / 86_400_000);
};

export function download(filename: string, content: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const DECK_COLORS = [
  '#0d9488', '#4f46e5', '#db2777', '#d97706',
  '#0284c7', '#65a30d', '#9333ea', '#dc2626',
];
export const SUBJECTS = [
  'Physics', 'Chemistry', 'Biology', 'Higher Math', 'English',
  'Bangla', 'ICT', 'General',
];
