export interface Deck {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: number;
}

export interface Card {
  id: string;
  deckId: string;
  front: string;
  back: string;
  tags: string[];
  dueAt: number;
  intervalDays: number;
  ease: number;
  repetitions: number;
  lapses: number;
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
}

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  title: string;
  subject?: string;
  dueAt?: number;
  priority: TaskPriority;
  done: boolean;
  createdAt: number;
  completedAt?: number;
}

export type FocusMode = 'focus' | 'break';

export interface FocusSession {
  id: string;
  startedAt: number;
  endedAt?: number;
  plannedMinutes: number;
  actualMinutes?: number;
  mode: FocusMode;
  subject?: string;
  completed: boolean;
}

export interface MockQuestion {
  id: string;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation?: string;
}

export interface MockTest {
  id: string;
  title: string;
  subject: string;
  questions: MockQuestion[];
  createdAt: number;
}

export interface MockAttempt {
  id: string;
  testId: string;
  startedAt: number;
  finishedAt: number;
  answers: number[];
  score: number;
  total: number;
}

export interface Settings {
  theme: 'dark' | 'light';
  dailyGoalCards: number;
  focusMinutes: number;
  breakMinutes: number;
  examDate?: string;
  name: string;
}

export interface AppState {
  version: 1;
  decks: Deck[];
  cards: Card[];
  notes: Note[];
  tasks: TaskItem[];
  sessions: FocusSession[];
  tests: MockTest[];
  attempts: MockAttempt[];
  settings: Settings;
}
