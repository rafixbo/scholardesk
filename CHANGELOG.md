# Changelog

All notable changes to ScholarDesk are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions follow
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-16

### Added

- Local-first desktop study suite (Electron + React + TypeScript) for Windows,
  macOS, and Linux, plus a GitHub Pages web demo sharing the same UI.
- SRS flashcards: decks, card editor, SM-2-style grading, due queue, study
  session with keyboard grading, CSV import/export.
- Card generation from notes (`Q:`/`A:`, `term :: definition`, cloze).
- Focus pomodoro timer with subjects, session log, streaks, and stats.
- Planner with task CRUD, priorities, due dates, filters, and week view.
- Notes with pin/tags/search and markdown-lite preview.
- Mock tests: take, timed submit, scored review with explanations, history,
  and a test creator.
- Analytics: retention estimate, review forecast, 14-day activity, subject
  breakdown, mock average.
- Dashboard with plan-today summary and exam countdown.
- Settings: theme (dark/light), daily goal, focus/break lengths, exam date,
  JSON export/import, reset to seed.
- Global search, keyboard shortcuts, toasts, accessible labels/focus states.
- Rich seed data: 5 subject decks, 40+ cards, notes, tasks, focus history,
  3 mock tests.
- Research and architecture docs (`docs/RESEARCH.md`, `docs/ARCHITECTURE.md`),
  user guide, and FAQ.
- CI (lint, typecheck, tests, build on Node 22/24; desktop artifacts on three
  OSes) and tag-driven releases with SHA-256 checksums.
