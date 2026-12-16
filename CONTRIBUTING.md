# Contributing to ScholarDesk

Thanks for helping students study better. ScholarDesk is a local-first desktop
study suite (Electron + React + TypeScript); the core engine is pure
TypeScript and heavily unit-tested.

## Setup

```bash
git clone https://github.com/rafixbo/scholardesk.git
cd scholardesk
npm ci
npm run dev        # web UI on Vite
npm test           # core unit tests (Vitest)
npm run lint
npm run typecheck
npm run build
npm start          # Electron shell (after build)
npm run dist       # desktop artifacts for your OS
```

## Where things live

- `src/core/` — scheduling, planner, focus, mock tests, notes parsing,
  analytics, storage, seed data. Pure functions, explicit timestamps, tests in
  `src/core/__tests__/`.
- `src/app/` — React views and styles. No UI/chart libraries; flat colors, no
  gradients; keep dark/light themes working via CSS variables.
- `electron/` — desktop shell. Keep context isolation and sandbox on; never
  expose filesystem/shell access to the renderer.
- `docs/` — research, architecture, user guide, FAQ. Update docs with code.

## Guidelines

- English only in code, comments, docs, and commit messages.
- New core behavior needs tests with fixed timestamps (deterministic).
- No new runtime dependencies without discussion; the app must stay offline
  and account-free.
- Keep import validation strict and error messages readable.
- Accessibility: labels on controls, visible focus, keyboard paths for study
  and navigation.

## Pull requests

Small, focused PRs with a clear description and test output. CI runs lint,
typecheck, tests, and build on Node 22/24, plus desktop artifact builds on
Windows/macOS/Linux.
