<p align="center">
  <img src="assets/banner.png" alt="ScholarDesk — the local-first desktop study suite" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/rafixbo/scholardesk/actions/workflows/ci.yml"><img src="https://github.com/rafixbo/scholardesk/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/rafixbo/scholardesk/releases"><img src="https://img.shields.io/github/v/release/rafixbo/scholardesk?color=0f766e" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0f766e.svg" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0b1220.svg" alt="Windows, macOS, Linux" />
  <img src="https://img.shields.io/badge/offline-first-14b8a6.svg" alt="Offline first" />
  <img src="https://img.shields.io/badge/account-none-14b8a6.svg" alt="No account" />
  <a href="https://rafixbo.github.io/scholardesk/"><img src="https://img.shields.io/badge/live-demo-0f766e.svg" alt="Live demo" /></a>
</p>

<p align="center">
  <img src="assets/logo.svg" alt="ScholarDesk logo" width="96" />
</p>

# ScholarDesk

**The local-first desktop study suite: SRS flashcards, focus sessions, planner, notes, mock tests, and analytics — free, offline, no account.**

Students juggle five apps to study: one for flashcards, one for focus timing,
one for tasks, one for notes, one for mock tests — most of them cloud accounts
with metered free tiers. ScholarDesk puts the whole daily study loop in one
calm desktop app that works offline and keeps your data on your device.

**Live demo:** https://rafixbo.github.io/scholardesk/ (same UI in the browser; data stays in your browser)
**Download:** Windows / macOS / Linux builds on the [Releases page](https://github.com/rafixbo/scholardesk/releases)

## Screenshot gallery

| Dashboard | Flashcards |
| --- | --- |
| ![ScholarDesk dashboard](docs/screenshot-dashboard.svg) | ![ScholarDesk flashcard study session](docs/screenshot-flashcards.svg) |
| **Focus** | **Analytics** |
| ![ScholarDesk focus session](docs/screenshot-focus.svg) | ![ScholarDesk analytics](docs/screenshot-analytics.svg) |

## Features

|  |  |  |
| --- | --- | --- |
| **SRS Flashcards** — SM-2 scheduling, due queue, keyboard grading | **Focus Sessions** — pomodoro, subjects, streaks | **Planner** — tasks, priorities, week view |
| **Notes → Cards** — Q/A, term::definition, cloze generation | **Mock Tests** — timed, scored, explained review | **Analytics** — retention, forecast, activity |
| **CSV Import/Export** — Quizlet/Anki text, spreadsheets | **Global Search** — decks, cards, notes, tasks | **JSON Backup** — your whole workspace, one file |
| **Dark / Light** — flat colors, no gradients | **Keyboard-First** — 1–8 views, Space flip, 1–4 grade | **Unicode** — Bangla and every script |

### Full feature list

1. **SRS flashcards** — decks, card editor, SM-2-style scheduling, due queue, study sessions with keyboard grading (`Space` flip, `1`–`4` grade)
2. **Card generation from notes** — `Q:`/`A:` lines, `term :: definition`, and cloze `{{...}}` become cards in one click
3. **CSV import/export** — bring Quizlet/Anki text exports or spreadsheets; quoted fields supported
4. **Focus pomodoro** — configurable focus/break lengths, subject tagging, session log, streaks
5. **Planner** — tasks with priority, subject, due dates, filters, and a week view
6. **Notes** — pin, tags, search, markdown-lite preview
7. **Mock tests** — timed attempts, scored review with explanations, history, test creator
8. **Analytics** — retention estimate, review forecast, 14-day activity, subject breakdown, mock average
9. **Dashboard plan-today** — due cards, overdue, today's tasks, focus target, exam countdown
10. **Global search** across decks, cards, notes, and tasks (`/` to focus)
11. **Keyboard-first** — `1`–`8` switch views, `?` shortcut list, accessible labels and focus states
12. **Dark and light themes** — flat colors, no gradients, readable typography
13. **JSON export/import** — your whole workspace in one file you own; move devices anytime
14. **Rich seed data** — 5 subject decks (Physics, Chemistry, Biology, Higher Math, English), 40+ cards, notes, tasks, focus history, 3 mock tests, so every screen works on first launch
15. **Unicode everywhere** — Bangla or any script in cards, notes, and search
16. **Desktop artifacts** — Windows NSIS/portable, macOS DMG/ZIP, Linux AppImage/tar.gz, built in CI with SHA-256 checksums
17. **Zero accounts, zero telemetry** — no network calls in the app; sandboxed Electron shell
18. **Tested core** — pure TypeScript engine with 45+ unit tests; CI on Node 22/24 plus three-OS desktop builds

## Why ScholarDesk (research summary)

Full research with sources lives in [docs/RESEARCH.md](docs/RESEARCH.md).
The short version, checked 2026-12-16:

- Anki still leads flashcard discussions, but complaints centre on workflow:
  chore-like reviews, dated UI, steep settings, slow card-making.
- Quizlet/RemNote free tiers are increasingly metered; AI study tools on
  Product Hunt are mostly cloud upload funnels.
- Local-first software (AFFiNE 82,991 stars, AppFlowy 80,543, Joplin 57,645,
  Anki 33,547) proves demand for data ownership — but no flagship free,
  offline, all-in-one study suite combines SRS + focus + planner + notes +
  mock tests + analytics.
- Bangladesh HSC study products show offline, exam-shaped demand (countdowns,
  flashcards, timers, model tests) — usually behind subscriptions.

ScholarDesk fills that gap as free, open-source, installable software.

## Install

### Desktop (recommended)

Download your platform build from
[Releases](https://github.com/rafixbo/scholardesk/releases), verify it against
`SHA256SUMS.txt`, and run it:

- **Windows:** `ScholarDesk-1.0.0-x64.exe` (installer). A portable build
  (`ScholarDesk-<version>-x64-portable.exe`) is produced from the next
  release onward; v1.0.0 ships the installer only.
  SmartScreen may warn on first launch because builds are unsigned.
- **macOS:** `ScholarDesk-1.0.0-arm64.dmg` (or `.zip`). First launch:
  right-click → Open (unsigned build).
- **Linux:** `ScholarDesk-1.0.0-x86_64.AppImage` (`chmod +x` then run) or the
  `.tar.gz`.

### Web demo

Open https://rafixbo.github.io/scholardesk/ — everything works, data persists
in browser storage. Export JSON before clearing browser data.

### From source

```bash
git clone https://github.com/rafixbo/scholardesk.git
cd scholardesk
npm ci
npm run dev      # web UI (Vite)
npm test         # unit tests
npm run build    # production web build
npm start        # Electron desktop shell
npm run dist     # desktop artifacts for your OS (release/)
```

Requires Node.js 22+ for development. The shipped app needs no Node.

## Usage

- **Study:** Flashcards → Study. Flip with `Space`, grade `1` Again / `2` Hard /
  `3` Good / `4` Easy. Due dates adapt per card.
- **Make cards from notes:** write `Q:`/`A:` pairs, `term :: definition`, or
  cloze `{{answer}}` in a note, then Notes → Generate cards.
- **Import cards:** Flashcards → Import CSV with `front,back,tags` columns.
- **Focus:** pick a subject, start the timer; completed sessions build your
  streak and subject breakdown.
- **Plan:** add tasks with due dates; set your exam date in Settings for the
  dashboard countdown.
- **Backup:** Settings → Export JSON. Import restores everything, including
  SRS state.

See [docs/USER-GUIDE.md](docs/USER-GUIDE.md) and [docs/FAQ.md](docs/FAQ.md).

## Configuration

All settings live in the app (Settings view) and persist locally:

| Setting | Default | Meaning |
| --- | --- | --- |
| Name | Student | Dashboard greeting |
| Theme | Dark | Dark or light UI |
| Daily card goal | 30 | Target reviews per day |
| Focus minutes | 25 | Pomodoro focus length |
| Break minutes | 5 | Pomodoro break length |
| Exam date | — | Enables the countdown |

Developers: `SCHOLARDESK_DEV_URL=http://localhost:5173 npm start` points the
Electron shell at a running Vite dev server.

## Architecture

Pure TypeScript core (`src/core/`: SRS, planner, focus, mock scoring, note
parsing, analytics, storage, seed) + React UI (`src/app/`) + sandboxed
Electron shell (`electron/`). No backend. Details in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```mermaid
flowchart TB
    subgraph Desktop["Desktop app (Windows / macOS / Linux)"]
        E["Electron shell<br/>sandboxed, context isolation"]
    end
    subgraph Web["Web demo (GitHub Pages)"]
        W["Same React UI"]
    end
    UI["React UI<br/>Dashboard · Flashcards · Focus · Planner<br/>Notes · Mock Tests · Analytics · Settings"]
    CORE["Pure TypeScript core<br/>SRS · planner · focus · mock scoring<br/>note parsing · analytics · storage · seed"]
    DATA[("Local data<br/>device storage + JSON export")]
    E --> UI
    W --> UI
    UI --> CORE
    CORE --> DATA
```

## Roadmap

- FSRS scheduling option with history-preserving migration
- Anki `.apkg` import and image occlusion cards
- Optional sync through a user-owned file/folder (still no account)
- Mobile companion sharing the same export format
- More seed packs (SSC, admission, language learning) and UI localization
- Signed desktop builds when certificates are available

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Core changes need deterministic unit
tests; UI stays library-free and offline.

## License

[MIT](LICENSE) © 2026 rafixbo
