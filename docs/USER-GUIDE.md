# ScholarDesk User Guide

## First run

ScholarDesk opens with sample data (Physics, Chemistry, Biology, Higher Math,
English) so every screen works immediately. Explore freely — then use
**Settings → Reset** to restore the sample, or delete decks/notes/tasks and
make it yours. Your data is stored locally on your device; nothing is uploaded.

## Daily flow

1. **Dashboard** shows today's plan: due cards, overdue count, today's tasks,
   focus target, streak, and exam countdown (set your exam date in Settings).
2. **Flashcards → Study** runs the due queue. Flip with `Space` or click, then
   grade: `1` Again, `2` Hard, `3` Good, `4` Easy. Scheduling adapts per card.
3. **Focus** runs pomodoro sessions (default 25/5, configurable). Pick a
   subject so Analytics can break down your time. Completed sessions feed
   your streak.
4. **Planner** holds tasks with priority, subject, and due dates; the week
   strip shows what lands on each day.
5. **Mock Tests** simulate exam conditions: answer, submit, review every
   question with explanations, and watch your average trend in Analytics.

## Making cards fast

- **From notes:** write lines like `Q: What is Newton's second law?` /
  `A: F = ma`, or `Mitochondria :: powerhouse of the cell`, or cloze deletions
  like `Water is {{H2O}}`. Then **Notes → Generate cards** into any deck.
- **CSV import:** in Flashcards, paste or upload CSV with
  `front,back,tags` columns (tags separated by `;`). Quoted fields with
  commas are supported. Export uses the same format.
- **Manual:** add cards one by one in any deck; edit or delete anytime.

## Notes

Notes support pinning, tags, search, and markdown-lite preview (headings,
bold, lists, inline code). Keep one note per chapter; generate cards after
each class while the material is fresh.

## Analytics

- **Retention estimate** from card ease/lapses — a health signal, not a grade.
- **Forecast** shows reviews due over the coming days; clear overdue first.
- **14-day activity** combines focus minutes, sessions, and mock attempts.
- **Subject breakdown** shows where focus time actually went.

## Backup and moving devices

**Settings → Export JSON** downloads your entire workspace. **Import JSON**
restores it on another device (desktop or web demo). Export before resetting
or switching machines. CSV export per deck works for spreadsheet workflows.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1`–`8` | Switch view (Dashboard … Settings) |
| `/` | Focus global search |
| `?` | Shortcut list |
| `Space` | Flip card (study mode) |
| `1`–`4` | Grade card (study mode) |

## Troubleshooting

- **Data missing after browser cleanup (web demo):** browser storage was
  cleared; restore from your last JSON export. The desktop app stores data in
  its own profile and is not affected by browser cleanup.
- **Import error:** the file must be a ScholarDesk JSON export (or CSV for
  cards). The error message names the invalid field.
- **Timer drift:** focus timing uses wall-clock timestamps, so sleep/wake
  keeps elapsed time honest; a session completes when you return.
