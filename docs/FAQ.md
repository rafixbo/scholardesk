# ScholarDesk FAQ

**Is ScholarDesk free?**
Yes — MIT-licensed open source, no paid tier, no account, no ads.

**Does it work offline?**
Yes. The desktop app and the web demo both run fully offline after load; all
data is local. There is no sync server, so use JSON export/import to move
between devices.

**How is this different from Anki?**
Anki is a superb scheduler with a steep learning curve and a dated feel, and
it does only flashcards. ScholarDesk combines SRS flashcards with focus
sessions, a planner, notes that generate cards, mock tests, and analytics in
one calm desktop app, with a gentler on-ramp. If you need Anki's add-on
ecosystem or FSRS today, keep Anki; ScholarDesk targets the all-in-one daily
study workflow. See `docs/RESEARCH.md` for the full comparison.

**Which scheduling algorithm is used?**
An SM-2 variant (grades, ease factor clamped 1.3–2.8, lapse reset). FSRS is on
the roadmap; card state is stored explicitly so migration will not lose
history.

**Can I import my existing cards?**
CSV import (`front,back,tags`) covers Quizlet/Anki text exports and
spreadsheets. Native `.apkg` import is on the roadmap.

**Where is my data?**
Desktop: the app profile directory managed by Electron. Web demo: your
browser's local storage for the site. Export JSON anytime from Settings —
that file is your backup and your migration path.

**Does it support Bangla / Unicode?**
Yes. Cards, notes, and tasks are Unicode text; Bangla (or any script) works in
content and search. The interface itself is English in v1.

**Windows SmartScreen / macOS Gatekeeper warnings?**
Release builds are unsigned (no paid certificates), so first launch may warn.
Verify the SHA-256 checksum from the release page, then allow the app. On
macOS, right-click → Open on first launch.

**Can I use it for subjects beyond science?**
Yes — decks, subjects, and mock tests are free-form. The seed data is
HSC-style science because that is the author's world; delete and replace it.

**How do I contribute?**
See `CONTRIBUTING.md`. Core logic is pure TypeScript with unit tests; UI is
React with no component library, so contributions stay approachable.
