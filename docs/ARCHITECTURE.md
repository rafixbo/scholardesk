# ScholarDesk Architecture

ScholarDesk is a local-first desktop study suite. One TypeScript codebase powers
three delivery forms:

1. **Desktop app** — Electron shell (`electron/`) packaging the built web UI
   for Windows, macOS, and Linux via electron-builder.
2. **Web demo** — the same UI deployed to GitHub Pages; data stays in the
   visitor's browser storage.
3. **Development** — Vite dev server for contributors.

There is no backend, no account, and no network dependency at runtime. All
user data lives on the device and can be exported/imported as JSON at any time.

## Layers

```
electron/          Desktop shell: window, navigation guard, preload bridge
src/app/           React UI: views, components, styles (flat colors, no gradients)
src/core/          Pure TypeScript engine: SRS, planner, focus, mock tests,
                   notes/card generation, analytics, storage, seed data
src/main.tsx       Entry point
```

### Core engine (`src/core/`)

Pure functions with explicit `now` timestamps, so every scheduling and
analytics rule is deterministic and unit-tested (Vitest, node environment).

| Module | Responsibility |
| --- | --- |
| `types.ts` | Deck, Card, Note, TaskItem, FocusSession, MockTest/Attempt, Settings, AppState |
| `srs.ts` | SM-2-style grading, due queue, deck stats, review forecast, retention estimate |
| `planner.ts` | Task stats and the "plan today" summary (due cards, tasks, exam countdown) |
| `focus.ts` | Pomodoro session stats, streaks, per-subject focus minutes |
| `mock.ts` | Mock-test scoring and attempt statistics |
| `notes.ts` | Card generation from notes (`Q:`/`A:`, `term :: definition`, cloze), CSV import/export with quoted fields |
| `analytics.ts` | Dashboard/analytics aggregates and global search |
| `storage.ts` | localStorage persistence, JSON export/import with validation |
| `seed.ts` | Rich first-run sample data (5 subject decks, notes, tasks, sessions, mock tests) |
| `utils.ts` | ids, date helpers, formatting, shuffle |

### UI (`src/app/`)

React 19, no UI/chart libraries. Views: Dashboard, Flashcards (decks, card
editor, CSV import/export, study session), Focus (pomodoro timer + session
log), Planner (tasks + week strip), Notes (CRUD, pin/tags/search,
markdown-lite preview, generate cards), Mock Tests (take, score, review,
create), Analytics (CSS bar charts), Settings (theme, goals, import/export,
reset). Keyboard shortcuts: `1`–`8` switch views, `/` focuses search, `?`
opens the shortcut list, `Space`/`1`–`4` grade during study.

State is a single `AppState` object held in React state and persisted on every
change through `storage.ts`. The UI never mutates core objects; grading,
scoring, and aggregation always go through core functions.

### Desktop shell (`electron/`)

- `main.cjs` — BrowserWindow with context isolation, sandbox, no node
  integration; external links open in the system browser; navigation outside
  the app is blocked.
- `preload.cjs` — exposes only platform/version info as `window.scholardesk`.
- Packaging: electron-builder (NSIS + portable for Windows, DMG + ZIP for
  macOS, AppImage + tar.gz for Linux), built in GitHub Actions per OS.

## Data model

`AppState` is versioned (`version: 1`) and fully serializable:

- **Decks & cards** — cards carry SRS state (`dueAt`, `intervalDays`, `ease`,
  `repetitions`, `lapses`) so scheduling survives export/import unchanged.
- **Notes** — plain text with markdown-lite rendering; card generation parses
  three authoring formats.
- **Tasks** — priority, subject, optional due date, completion timestamp.
- **Focus sessions** — planned vs actual minutes, mode, subject, completion.
- **Mock tests & attempts** — questions with choices/explanations; attempts
  store raw answers plus score for review.
- **Settings** — theme, daily card goal, focus/break lengths, exam date, name.

Import validates structure and throws readable errors instead of corrupting
existing data. Export is a single JSON file the user owns.

## Scheduling algorithm

SM-2 variant: grades 0–5; grade < 3 is a lapse (interval resets to 1 day,
lapses increment); otherwise intervals grow 1 → 6 → `interval × ease` days,
with ease clamped to 1.3–2.8. Due queues sort by `dueAt`; the forecast buckets
due cards per day for the next N days (overdue counts into today).

## Testing

- Core: 45+ Vitest unit tests with fixed timestamps (grading, lapses, ease
  clamp, CSV round-trip with quoted commas, note parsing formats, mock
  scoring, streaks, import validation, seed integrity, search, planning).
- CI: lint + typecheck + tests + production build on Node 22/24, then desktop
  artifacts on Windows/macOS/Linux runners.
- Release: tag `v*` builds all desktop artifacts and publishes a GitHub
  Release with SHA-256 checksums.

## Security & privacy

- No telemetry, no accounts, no network calls in the app itself.
- Electron renderer is sandboxed with context isolation; the preload bridge
  exposes no filesystem or shell access.
- Imported JSON/CSV is treated as data only (no code execution paths);
  markdown-lite rendering escapes HTML before applying formatting.

## Roadmap hooks

The core/UI split keeps future work isolated: FSRS scheduling, Anki `.apkg`
import, sync via user-owned files, image occlusion, and a mobile companion can
each land without rewriting the engine or the shell. See the README roadmap.
