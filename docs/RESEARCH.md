# ScholarDesk — Market and Product Research

- **Project:** ScholarDesk, a local-first desktop study suite for students
- **Scope:** SRS flashcards, focus/Pomodoro sessions, planner/tasks, notes with
  card generation, mock tests, analytics, and import/export
- **Form:** End-user PC software, free, offline, no account
- **Author GitHub:** rafixbo
- **Research date / sources accessed:** 2026-12-16
- **Status:** Research document only. Prices, limits, and star counts below are
  point-in-time observations from the cited sources, not guarantees.

## 1. Executive summary

ScholarDesk should not try to out-Anki Anki, out-Notion Notion, or out-Quizlet
Quizlet. The defensible opening is narrower and more useful: **one calm,
offline desktop workspace that joins the daily study loop** — plan today,
focus, review due cards, turn notes into cards, sit a mock test, and see what
to do next — without an account, subscription meter, ads, or a server holding
the student's work.

Five findings drive that position:

1. **The scheduler is no longer the hard differentiator.** Anki already offers
   FSRS, and FSRS-style scheduling is spreading into notes tools and new study
   apps. ScholarDesk needs a credible modern scheduler, but its advantage must
   come from workflow integration and low friction, not from claiming a novel
   memory algorithm.
2. **Card creation is the visible pain.** Repeated Anki-alternative coverage in
   2026 identifies manual card-making, a steep learning curve, dated interface,
   and review backlog anxiety as reasons students look elsewhere, even while
   Anki remains the most recommended option in sampled Reddit discussion.
3. **Free tiers are being metered more tightly.** Quizlet and RemNote still
   offer useful free plans, but practice tests, Learn rounds, PDF annotation,
   image occlusion, and AI generation are capped. A genuinely free offline app
   with no usage counters is therefore a clear, honest contrast.
4. **Local-first is a mainstream expectation, not a niche slogan.** In 2026,
   local-first is discussed as data ownership, privacy, speed, and survival if
   a vendor changes terms. Obsidian, Logseq, AFFiNE, AppFlowy, Joplin, SiYuan,
   and Super Productivity show large GitHub audiences for software that keeps
   user data under user control.
5. **AI study tools are flooding Product Hunt, but most are cloud upload
   funnels.** Turbo AI, ClutchPrep, Study Sprout, StudyVisually, Decks, and
   similar launches promise notes/PDFs/videos turned into flashcards and
   quizzes. ScholarDesk can answer the underlying job — faster card creation —
   with deterministic, inspectable, offline note-to-card generation first, and
   optional bring-your-own-key AI later, rather than making upload-to-cloud the
   product.

The Bangladesh board-exam angle strengthens the case. Local HSC/SSC products
already advertise offline practice, exam countdowns, chapter-wise MCQs, model
tests, and low monthly prices in BDT, which proves students value offline
access and exam-shaped planning. It also warns ScholarDesk not to compete as a
content library: Khata, Smriti, Pathshala MCQ, and HSC Prostuti sell syllabus
content, question banks, or AI help. ScholarDesk's role is the student's own
desk: their notes, cards, tasks, focus time, mock results, and revision queue,
usable during load-shedding, weak mobile data, or a deliberate internet-off
study block.

**Recommended one-line positioning:**

> ScholarDesk is a free, offline, no-account desktop study suite that turns
> your notes into spaced-repetition cards and joins planning, focus, mock
> tests, and analytics into one daily revision loop.

**Recommended first-release promise:** install, open, study today. No sign-up,
no sync decision, no deck-options exam, no paywall, and every byte exportable.

## 2. Research method and evidence quality

### 2.1 What was checked on 2026-12-16

- Web search across Reddit-oriented discussion summaries and comparison pages
  covering r/Anki, r/GetStudying, r/productivity, r/software, r/selfhosted,
  r/opensource, and r/SideProject themes.
- Hacker News-oriented coverage of Show HN launches, especially local-first
  notes/flashcards and offline productivity tools in November 2026.
- Product Hunt launches for AI study tools and all-in-one study workspaces.
- GitHub search and the GitHub CLI (`gh search repos`, `gh api repos/...`) for
  competitor repositories, topics such as flashcards and Pomodoro, and exact
  star/fork counts.
- Pricing and free-tier comparisons whose authors state when they checked
  vendor pricing pages, help centres, or app-store listings in late 2026.
- Bangladesh SSC/HSC product pages for local pricing, offline claims, and
  exam-preparation expectations.

### 2.2 How to read the evidence

- **Verified directly:** GitHub star counts retrieved with `gh` on 2026-12-16.
- **Secondary but dated:** Prices and plan limits from comparison articles
  that state their own checking dates in November or December 2026. These can
  change and differ by country, platform, and billing period.
- **Directional:** Reddit, Hacker News, and Product Hunt signals show what
  early adopters complain about and what makers are launching. They are not a
  representative survey of all students.
- **Vendor claims:** User counts and efficacy claims on launch pages are
  reported as claims, not independently verified facts.
- **No invented numbers:** Where a source did not publish a number, this
  document does not estimate one.

### 2.3 Important caveat

Several 2026 comparison sites are themselves selling a study tool. Their
rankings are therefore treated as evidence of market language and competitor
positioning, not as neutral verdicts. Cross-checking the same price or limit
across two independent comparisons was preferred wherever possible.

## 3. Trend signals

### 3.1 Local-first, offline, and data ownership

Local-first has moved from a 2019 research idea into ordinary product
language. A 2026 overview describes the primary copy of data living on the
client, with a server acting only as courier, and notes a dedicated FOSDEM
2026 devroom for local-first, sync engines, and CRDTs. Another 2026 analysis
links the appeal directly to AI-training clauses, cloud scanning, breaches,
and the simple guarantee that data cannot be misused on a server if it was
never uploaded.

For ScholarDesk, the practical translation is not CRDT research. It is:

- The database and files live in a folder the student can find.
- The app works with Wi-Fi off, indefinitely.
- Export is a first-class feature, not a support ticket.
- No account is required to begin, continue, or leave.
- Optional future sync must never become a condition for using local data.

GitHub demand supports this direction. On 2026-12-16, `gh` returned 82,991
stars for AFFiNE, 80,543 for AppFlowy, 57,645 for Joplin, 47,720 for SiYuan,
45,910 for Logseq, and 24,686 for Super Productivity. These are not direct
study-suite competitors, but they prove a large audience rewards local control,
open formats, and offline-first productivity.

**Implication:** ScholarDesk should market ownership in concrete terms —
"your study data is a file on your PC; export everything any time" — rather
than using local-first as unexplained jargon.

### 3.2 Anki fatigue is about workflow, not memory science

Anki remains formidable. Its desktop and Android apps are free, it works
offline, shared decks are huge in medicine and languages, add-ons are deep,
and FSRS is available. A December 2026 comparison that read 10 Reddit threads
from 2024 to 2026, with 402 replies in total, still found Anki the most
recommended app, with 70 replies, ahead of Quizlet at 15 and RemNote at 7
outside language-learning contexts.

The same sample explains why people still search for alternatives: reviews
that feel like a chore, cards with no context, an old-looking interface,
settings and learning curve, and time spent making cards. Other 2026
comparisons repeat the pattern: making cards takes hours, note types and deck
options are unexplained inside the app, sync can force one-way choices, the
iOS app is a paid one-off, and there is no built-in PDF/notes-to-cards flow.

There is also a stewardship signal. In February 2026, Anki's creator Damien
Elmes announced that AnkiHub would look into gradually taking over business
operations and open-source stewardship. That does not make Anki weak, but it
does make students and contributors more attentive to alternatives and to
import/export safety.

**Implication:** ScholarDesk should respect Anki users, import their decks and
history where feasible, and compete on first-run clarity, note-to-card speed,
daily planning, and backlog recovery — not on mocking Anki.

### 3.3 FSRS is becoming the expected scheduler

FSRS (Free Spaced Repetition Scheduler) models difficulty, stability, and
retrievability for each card and schedules review when predicted recall falls
to a target, commonly 90%. Anki has offered FSRS since version 23.10, although
comparisons in late 2026 still describe it as optional rather than the default
for every user. RemNote and Obsidian's Spaced Repetition plugin also expose
FSRS or SM-2 choices.

The evidence needs honesty. The open SRS benchmark uses review logs from about
10,000 Anki users and hundreds of millions of reviews, and FSRS predicts recall
better than SM-2 in that benchmark. However, prediction accuracy is not the
same as a controlled trial of exam outcomes, and workload savings depend on
the collection, target retention, and answering behaviour. ScholarDesk must
not promise a specific percentage of saved reviews or higher marks.

**Implication:** Implement a well-tested FSRS-compatible scheduler or a
clearly documented SM-2/FSRS-style scheduler, show the next interval on each
answer button, allow desired-retention and daily-new-card limits, and provide
a gentle backlog mode. Test scheduler maths with unit tests and golden cases.

### 3.4 AI card generation is the Product Hunt centre of gravity

Product Hunt launches found on 2026-12-16 repeatedly promise the same
transformation: upload a PDF, recording, video, slides, or notes; receive
summaries, flashcards, quizzes, and sometimes podcasts or practice exams.

- **Turbo AI** presents PDFs, lecture recordings, videos, and audio converted
  into editable notes, flashcards, quizzes, and podcasts, and claims more than
  5 million users. The user count is a vendor claim.
- **ClutchPrep** emphasises weak-topic tracking and adaptive questions, with
  the pitch that most tools make students study blindly.
- **Study Sprout** promises summaries, flashcards, quizzes, cheat sheets,
  transcripts, mind maps, and audio from almost any file.
- **StudyVisually** offers seven study modes from a PDF, handwritten-note
  photo, or pasted text, with free entry and paid tiers listed at USD 4 and
  USD 8 per month on its launch page.
- **Decks** starts from app-juggling pain — notes, flashcards, tasks, chat,
  and journal in separate apps — and combines AI chat, flashcards, notes,
  kanban, and other tools in one workspace.
- **open-study**, launched on Product Hunt in November 2026, is especially
  relevant: a native Mac, local-first, open-source workspace combining notes,
  flashcard decks, annotated PDFs, quizzes, tasks, Pomodoro, and progress
  charts, with no account and SM-2 scheduling. It validates the suite idea
  while leaving Windows/Linux and a broader student workflow open.

**Implication:** Students clearly want less manual card typing. ScholarDesk's
offline answer should be structured generation the student can inspect:
headings become deck sections, question/answer lines become cards, cloze
markers become deletions, tables become row cards, and every generated card
keeps a link back to its source note. Optional AI must be explicit, off by
default, and never required for the core loop.

### 3.5 Focus tools are merging with tasks and analytics

Forest popularised gamified focus, but 2026 alternatives coverage repeatedly
notes the desktop gap: Forest is phone-centred, with computers covered mainly
by browser extensions, and it is not a timesheet or study-planning tool.
Pomofocus is praised as a simple free browser Pomodoro timer with task lists.
Focus To-Do combines Pomodoro with tasks across desktop and mobile. Super
Productivity goes further: tasks, time tracking, focus mode, calendar
timeboxing, habits, and optional sync, local-first with no account.

Hacker News coverage in November 2026 shows the same convergence. Olumino's
Show HN launch paired Markdown notes with swipeable FSRS flashcards. OpenTodo
paired tasks and calendar time blocking with Pomodoro/Flowtime focus logged to
the task. A Super Productivity write-up described replacing Todoist, Toggl,
and a Pomodoro timer with one free open-source app.

**Implication:** A bare countdown timer is not enough. ScholarDesk focus
sessions should attach to a subject, task, deck, or mock test; log actual
minutes; support Pomodoro, custom intervals, stopwatch/flow, and breaks; and
feed analytics without turning study into a punishment score.

### 3.6 Subscription metering is creating a trust opening

Quizlet and RemNote are strong products, but their 2026 plan structures show
how quickly "free" becomes a meter:

- Quizlet free use includes basic flashcards with ads and limited Learn/test
  access. Comparisons checked in late 2026 list Plus at USD 35.99 per year
  with caps such as 20 Learn rounds and 3 practice tests per month, and Plus
  Unlimited at USD 44.99 per year to remove those caps.
- RemNote free use includes unlimited plain notes and cards, but caps include
  3 annotated PDFs/files, 5 image-occlusion cards, small file-size limits, and
  limited AI card runs. Pro is listed at USD 96 per year; Pro with AI at
  USD 216 per year.
- Forest's core timer is free on mobile, while Plus is listed from USD 5.99
  per month in app-store-based comparisons.
- Obsidian's core app is free with local Markdown files; Sync starts at USD 4
  per user per month billed annually. Notion's free plan is generous for solo
  use, Plus is listed at USD 10 per user per month billed annually, and the
  free education plan is aimed at eligible college/university students rather
  than school students.

Exact prices vary by platform and region. The strategic point is stable:
students are being asked to rent back pieces of their own study loop.

**Implication:** ScholarDesk's free claim must be absolute for the desktop
core: unlimited decks, cards, notes, tasks, focus sessions, mock tests, and
exports. If optional paid services ever exist, they must not meter local
studying.

### 3.7 Board-exam students need exam-shaped planning

Bangladesh-focused products show what local students already expect:

- **Khata** targets SSC 2027, HSC 2027, and IBA admission, plans backwards
  from the first exam, follows the NCTB syllabus, saves today's study for
  offline use, and lists Khata Plus at BDT 199 for 30 days.
- **Smriti** combines flashcards, notes, tasks, exams, a study timer, exam
  countdowns, and offline phone review for SSC, HSC, admission, and university
  students, with Pro listed at BDT 250 per month or BDT 999 per year after a
  trial.
- **Pathshala MCQ** sells large MCQ banks across BCS, SSC, HSC, medical, and
  other categories, with offline downloads and analytics on paid tiers.
- **HSC Prostuti** offers chapter-wise MCQ practice, board-pattern model
  tests, lecture-sheet PDFs, offline question-bank use, no account, and local
  progress, supported by ads and optional purchases.

These products validate offline access, countdowns, chapter organisation, and
model tests. They also show the risk: content libraries and AI chat are
crowded, and a desktop suite without a question bank must be clear that it is
a personal study system, not a syllabus-content provider.

**Implication:** ScholarDesk should include exam countdowns, subject/chapter
organisation, syllabus checklists the student can edit, mock-test templates,
and importable question sets. It should not bundle copyrighted board content
or claim official NCTB affiliation.

### 3.8 Open-source study tools are fragmented

GitHub search on 2026-12-16 found a long tail of flashcard, Pomodoro, and
study-planner repositories, most with very small star counts. The large
exceptions are Anki, AnkiDroid, general knowledge tools, and general
productivity apps. Topic search for flashcards surfaced AnkiDroid at 12,480
stars and the Obsidian Spaced Repetition plugin at 2,641 stars, while many
newer AI/flashcard projects sat below a few hundred stars. Topic search for
Pomodoro surfaced Super Productivity at 24,686 stars, Pomotroid at 5,669,
Catime at 5,053, Pomatez at 4,938, and TomatoBar at 3,623.

Study-planner search was especially fragmented: the top results found were
small projects, commonly below 100 stars. That does not prove low demand; it
shows that planning alone is not a destination product. Planning becomes
valuable when joined to due reviews, focus time, and exam dates.

**Implication:** ScholarDesk can stand out by being a maintained, documented,
cross-platform desktop suite rather than another single-purpose timer or
flashcard clone. Release quality, screenshots, importers, and tests matter as
much as feature count.

## 4. Competitor analysis

### 4.1 Direct and adjacent competitors

| Product | Form | Pricing signal, late 2026 | Strengths | Gaps ScholarDesk can address |
|---|---|---|---|---|
| Anki | Desktop, Android, iOS, web sync | Free desktop/Android; iOS paid one-off, commonly listed at USD 24.99 | Best-known SRS, FSRS option, offline, add-ons, shared decks, import/export | Steep setup, dated feel, manual card creation, backlog anxiety, no planner/focus/mock-test loop |
| Quizlet | Web and mobile, cloud | Free with ads/limits; Plus USD 35.99/yr; Plus Unlimited USD 44.99/yr in comparisons | Huge shared sets, easy start, Learn/Test modes, school familiarity | Paywalled study modes, ads, cloud/account centre, weaker long-term SRS history, limited offline ownership |
| RemNote | Web, desktop, mobile, cloud | Free unlimited notes/cards with caps; Pro USD 96/yr; Pro with AI USD 216/yr | Notes become cards, PDF annotation, exam scheduler, Anki import | Cloud subscription, AI/PDF caps, complexity, cost for students, not a focus/planner suite |
| Forest | Mobile-first, browser extension | Free core; Plus from USD 5.99/mo in comparisons | Delightful gamification, phone-down behaviour, social motivation | Weak desktop story, no flashcards/notes/mock tests, limited study analytics by subject |
| Notion | Cloud workspace | Free solo; Plus USD 10/user/mo billed annually; education offer for eligible higher-ed students | Databases, calendars, templates, collaboration, polished planning | Cloud/account, offline limits, no native SRS/focus/mock-test loop, school students may not qualify for education plan |
| Obsidian | Local Markdown desktop/mobile | Core free; Sync from USD 4/user/mo billed annually | Local files, links/graph, plugins, privacy, no sign-up for core app | Study loop requires plugins and setup; no built-in planner/focus/mock tests; sync is paid or DIY |
| Mochi | Markdown flashcards, cross-platform | Free local-only; Pro listed at USD 5/mo billed annually in comparisons | Cleaner Anki-like experience, Anki import, Markdown cards | Sync paywall, flashcards only, smaller ecosystem, no exam planner/focus suite |
| Brainscape | Mobile/web flashcards | Free self-made cards; Pro from USD 7.99/mo in comparisons | Simple confidence-based review, phone-first | Offline/subscription limits reported, less desktop depth, no full study suite |
| Knowt / Gizmo / Turbo AI | Cloud/mobile AI study tools | Free entry with paid tiers; exact limits vary | Fast AI generation, phone-first, Quizlet/Anki import in some cases | Upload/cloud dependence, AI accuracy, subscription meters, weak data ownership |
| Super Productivity | Desktop/mobile open source | Free and open source | Tasks, time tracking, focus, calendar, offline-first, no account | General work tool, no SRS flashcards, notes-to-cards, or mock tests |
| open-study | Native Mac, open source | Free, AGPL, early | Local-first suite: notes, decks, PDFs, quizzes, tasks, Pomodoro, charts | Mac-only, early, no account/sync by design, narrower platform reach |
| Khata / Smriti | Bangladesh web/mobile study products | Khata Plus BDT 199/30 days; Smriti Pro BDT 250/mo or BDT 999/yr | SSC/HSC focus, exam countdown, offline today/review, local payment methods | Content/AI/subscription model, phone/web centre, not a free offline desktop suite |
| Pathshala MCQ / HSC Prostuti | Bangladesh MCQ/model-test apps | Free tiers with paid plans/ads | Question banks, chapter MCQs, board-pattern tests, offline practice | Content consumption, ads/paywalls, limited personal notes/SRS/planning depth |

### 4.2 Verified GitHub star counts

Retrieved with the GitHub CLI on **2026-12-16**. Star counts change daily and
measure attention, not active students or learning outcomes.

| Repository | Stars | Forks | What it proves |
|---|---:|---:|---|
| toeverything/AFFiNE | 82,991 | 6,128 | Local-first workspace demand is large |
| AppFlowy-IO/AppFlowy | 80,543 | 6,495 | Open Notion alternative demand is large |
| laurent22/joplin | 57,645 | 6,548 | Privacy-focused notes have a durable audience |
| siyuan-note/siyuan | 47,720 | 3,165 | Local/self-hosted knowledge tools, including flashcards, attract users |
| logseq/logseq | 45,910 | 2,909 | Local outliner/knowledge graph demand is strong |
| ankitects/anki | 33,547 | 3,500 | Anki is the open-source SRS benchmark |
| super-productivity/super-productivity | 24,686 | 2,478 | Offline tasks + focus + time tracking is a proven suite |
| obsidianmd/obsidian-releases | 24,235 | 8,064 | Obsidian ecosystem attention; this is not the closed-source app code |
| ankidroid/Anki-Android | 12,480 | Not recorded here | Mobile Anki demand is substantial |
| Splode/pomotroid | 5,669 | Not recorded here | A polished single-purpose Pomodoro timer can grow |
| vladelaina/Catime | 5,053 | Not recorded here | Tiny desktop timers attract desktop users |
| zidoro/pomatez | 4,938 | Not recorded here | Focus/break tools remain popular |
| ivoronin/TomatoBar | 3,623 | Not recorded here | Native menu-bar focus tools have an audience |
| st3v3nmw/obsidian-spaced-repetition | 2,641 | Not recorded here | Students will add SRS to local notes via plugins |
| open-spaced-repetition/fsrs4anki | 4,162 | Not recorded here | FSRS ecosystem interest is visible |
| kirill-markin/flashcards-open-source-app | 126 in search result dated 2026-12-12 | 28 in same result | New open flashcard apps start small; distribution is hard |

Repository URLs are listed in the sources section. Counts for Anki, Logseq,
AppFlowy, AFFiNE, Joplin, SiYuan, Super Productivity, and Obsidian releases
were read through `gh api`. Topic-search counts were read through
`gh search repos`.

### 4.3 What competitors teach ScholarDesk

- **From Anki:** respect scheduling, import/export, keyboard review, and deck
  portability. Do not trap users.
- **From Quizlet:** first card set must be effortless; mock tests and Learn-
  style modes matter to school students.
- **From RemNote:** notes and cards should be one writing act, not two apps.
- **From Forest:** focus needs a gentle reward and a visible streak, without
  shame mechanics.
- **From Notion:** students love a planner they can shape; templates for exam
  countdowns and subject trackers are valuable.
- **From Obsidian:** plain files, local ownership, and no sign-up build trust.
- **From Super Productivity:** tasks, focus, and time logs belong together.
- **From open-study:** the all-in-one local study workspace is already being
  validated, but platform reach and maturity are open.
- **From Bangladesh HSC apps:** countdowns, chapters, model tests, offline
  use, and low cost are not optional local details; they are the product.

## 5. Gap analysis

### Gap 1: The daily loop is split across five apps

A typical student plans in Notion or a notebook, focuses with Forest or
Pomofocus, reviews in Anki or Quizlet, writes notes in Obsidian/RemNote, and
takes mock tests somewhere else. Each app knows one slice. None can answer:
"What should I do in the next 90 minutes before Friday's physics test?"

**ScholarDesk answer:** a Today view that merges due cards, planned tasks,
exam countdown, focus target, and suggested next session.

### Gap 2: Free usually means metered, ad-supported, or cloud-locked

Students can start free almost everywhere, but the useful parts — practice
tests, AI generation, PDF annotation, offline mode, sync, analytics — are
often capped. For a student without a card, foreign-currency subscription, or
reliable internet, the free tier may be a demo rather than a tool.

**ScholarDesk answer:** unlimited local core, no ads, no account, no counters.

### Gap 3: Card creation is either manual or cloud-AI

Anki asks students to type every card. New AI tools ask students to upload
their material to a cloud service and trust generated cards. The middle path
is under-served: deterministic generation from the student's own structured
notes, fully offline and editable before saving.

**ScholarDesk answer:** note syntax and templates that generate cards locally,
with preview, source links, duplicate warnings, and bulk edit.

### Gap 4: Backlog recovery is emotionally badly designed

Spaced repetition fails when a student misses a week and returns to hundreds
of due cards. Tools often present the pile as debt. Students then avoid the
app, which makes the pile worse.

**ScholarDesk answer:** backlog triage — cap today's queue, prioritise exam-
near and weak cards, pause new cards automatically, show a recovery plan in
days, and never use streak-loss shame.

### Gap 5: Mock tests are disconnected from revision

Quizlet tests, MCQ apps, and school model tests produce a score, but the
missed questions rarely become tomorrow's flashcards and tasks automatically.

**ScholarDesk answer:** every mock-test mistake can become a card, a note
highlight, and a follow-up task in one click, with subject/chapter analytics.

### Gap 6: Desktop study is neglected by phone-first tools

Forest, Quizlet, Brainscape, Gizmo, and many Bangladesh MCQ apps are phone-
centred. Desktop is where students write long notes, use a keyboard, open
PDFs, and sit timed mock tests. Pomodoro tools prove desktop demand, but they
rarely connect to flashcards or exam planning.

**ScholarDesk answer:** keyboard-first desktop design, large-screen analytics,
printable/exportable revision sheets, and distraction-light focus mode.

### Gap 7: Import/export is treated as a migration feature, not trust

Students fear losing years of cards. Anki import is a headline feature for
Mochi, RemNote, Gizmo, and Obsidian plugins because lock-in is real.

**ScholarDesk answer:** CSV/TSV, Markdown, JSON backup, Anki-compatible
export where feasible, and a documented data folder from day one.

## 6. Why now

1. **FSRS is mature enough to build on.** Open implementations and benchmarks
   exist, and students increasingly expect modern scheduling.
2. **AI fatigue is creating a privacy opening.** As every study tool becomes
   an upload funnel, a fast offline tool with inspectable generation stands
   out.
3. **Subscription fatigue is visible in plan design.** Metered Learn rounds,
   practice tests, PDF caps, and AI credits make "free forever on your PC" a
   crisp message.
4. **Local-first tooling and expectations have matured.** SQLite, Markdown,
   file-based export, and cross-platform desktop frameworks make a robust
   offline suite feasible for a small open-source project.
5. **Anki stewardship is in transition.** Students are more open to trying a
   respectful alternative that imports their work.
6. **Board-exam cycles create recurring urgency.** SSC/HSC and similar exam
   cohorts need countdowns, revision queues, and model tests every year.
7. **The suite idea is validated but not owned.** open-study, Decks, Super
   Productivity, RemNote, and AI study launches each prove part of the loop;
   a free cross-platform desktop suite can join them without copying any one
   product.

## 7. Target users

### 7.1 Primary: board-exam and school students

- SSC/HSC students in Bangladesh and similar board-exam systems in South Asia.
- Needs: subject/chapter organisation, exam countdown, daily revision queue,
  MCQ/mock practice, focus sessions, offline use during weak connectivity or
  load-shedding, and zero subscription cost.
- ScholarDesk must support Bangla text correctly in notes and cards, even if
  the interface ships in English first. Unicode, fonts, search, and export
  must be tested with Bangla content.
- The app should not require a school email, card, or foreign payment method.

### 7.2 Primary: self-directed desktop learners

- University students, language learners, medical/STEM students, and
  professionals maintaining long-term knowledge.
- Needs: Anki import, keyboard review, notes-to-cards, analytics, backup, and
  data ownership.
- They will judge ScholarDesk on scheduler quality, import fidelity, and
  whether the app stays fast with large decks.

### 7.3 Secondary: privacy-conscious productivity users

- Obsidian/Logseq/Super Productivity users who want study features without
  another cloud account.
- Needs: Markdown/CSV/JSON portability, local files, no telemetry by default,
  and clear backup/restore.

### 7.4 Secondary: teachers, tutors, and study groups

- Needs: shareable deck files, printable revision sheets, mock-test imports,
  and templates for a class or coaching batch.
- ScholarDesk should support file sharing without building a social network,
  classroom surveillance, or a hosted account system in the first release.

### 7.5 Non-targets for the first release

- Students who mainly want a ready-made question bank or video course.
- Teams needing real-time collaboration.
- Users who require phone sync before they will start.
- Anyone expecting AI to learn the syllabus for them.

Naming non-targets protects the roadmap. ScholarDesk is a desk, not a school,
social network, or content marketplace.

## 8. Feature priorities mapped to gaps

### 8.1 Must have for a credible first release

| Priority | Feature | Gap addressed | Acceptance idea |
|---|---|---|---|
| P0 | Today dashboard: due cards, tasks, exam countdown, focus target, next action | Split daily loop | Student can start studying in under 10 seconds from launch |
| P0 | Decks and SRS review with Again/Hard/Good/Easy, interval previews, keyboard shortcuts | Anki fatigue, scheduler expectation | Review session works fully offline with large decks |
| P0 | Daily new-card limit, due cap, backlog recovery mode | Review pile anxiety | Returning after 14 days shows a calm recovery plan |
| P0 | Notes with local card generation: Q/A lines, cloze, headings, tables, preview before save | Manual card creation | A structured note becomes editable cards without internet |
| P0 | Planner/tasks by subject, chapter, date, priority, and exam | Planning fragmentation | Tasks appear in Today and can start a focus session |
| P0 | Focus sessions: Pomodoro, custom, stopwatch/flow, breaks, session log | Forest desktop gap | Focus time is logged to subject/task/deck |
| P0 | Mock tests: timed MCQ/short-answer sets, scoring, mistake review | Test/revision disconnect | Missed questions can become cards and tasks |
| P0 | Analytics: retention, due forecast, focus minutes, subject/chapter weakness, mock trend | Studying blindly | Analytics suggest next action, not only charts |
| P0 | Import/export: CSV/TSV, Markdown, JSON backup/restore, deck files | Lock-in fear | Full backup can be restored on a clean install |
| P0 | No account, no telemetry by default, local data folder, offline help | Privacy and cost | Airplane-mode test passes for every core feature |
| P0 | Bangla/Unicode-safe notes, cards, search, and export | Bangladesh student fit | Bangla sample deck imports, reviews, searches, exports correctly |

### 8.2 Should have after the core loop is stable

| Priority | Feature | Reason |
|---|---|---|
| P1 | Anki `.apkg` import with scheduling history where feasible | Removes switching fear for Anki users |
| P1 | Image occlusion and image cards | Diagrams matter in biology, geography, and STEM |
| P1 | PDF annotation-to-card workflow, fully local | Lecture slides and guide PDFs are core student material |
| P1 | Exam templates: SSC/HSC-style subject/chapter checklists, editable | Faster start without bundled copyrighted content |
| P1 | Printable revision sheets and deck export for sharing | Teachers and study groups need paper/file workflows |
| P1 | Gentle streaks, weekly review, and focus garden/ambient sounds | Motivation without shame or phone dependence |
| P1 | Optional bring-your-own-key AI generation, off by default | Meets AI expectations without cloud lock-in |
| P1 | Local network or file-based sync guidance | Multi-device need without forcing a server |

### 8.3 Explicitly defer

- Hosted accounts, social feeds, leaderboards, and chat.
- A built-in question bank or video-course library.
- Real-time collaboration.
- Proctoring, surveillance, or anti-cheating claims.
- A mobile app before the desktop data model and export format are stable.
- Any feature that makes local studying depend on a server.

## 9. Product principles

1. **Open and study.** No account wall, onboarding quiz, or sync decision.
2. **Your data is a file.** Visible folder, documented formats, full export.
3. **Calm over gamified guilt.** Streaks encourage; they never punish illness,
   exams, family duties, or load-shedding.
4. **Inspectable generation.** Every generated card shows its source and can
   be edited or rejected before saving.
5. **Honest learning claims.** Spaced repetition helps memory; ScholarDesk
   must not promise marks, ranks, or a percentage improvement.
6. **Keyboard first, mouse friendly.** Review, card creation, and mock tests
   should be fast without a mouse.
7. **Fast on modest PCs.** Students may use older laptops; startup, search,
   and review must stay responsive.
8. **No dark patterns.** No ads, fake urgency, hidden counters, or export
   paywalls.

## 10. Risks and limits

### 10.1 Product risks

- **Scope creep:** Flashcards, notes, planner, focus, mock tests, and
  analytics can become six mediocre tools. The Today loop must integrate them,
  and each module needs a narrow first version.
- **Anki comparison:** Power users will test scheduler behaviour, import
  fidelity, add-on equivalents, and large-deck performance. ScholarDesk should
  publish limitations plainly.
- **AI expectations:** Some students will expect one-click PDF-to-perfect-cards.
  Deterministic generation is safer but less magical; messaging must explain
  the trade-off.
- **Mobile expectation:** Many Bangladesh students are phone-first. A desktop
  suite must be honest about its form and make export/share easy, rather than
  pretending to replace phone revision.
- **Content expectation:** HSC students may ask for board questions and
  suggestions. Bundling copyrighted content creates legal and maintenance
  risk; importable templates are safer.

### 10.2 Technical risks

- **Data loss:** Local-first means the student's PC is the vault. Automatic
  local backups, restore tests, and export reminders are mandatory.
- **Import fidelity:** Anki packages contain templates, media, and scheduling
  states that may not map cleanly. Lossy import must be reported, not hidden.
- **Scheduler correctness:** FSRS parameters, learning steps, lapses, and
  late reviews need unit tests and documented behaviour.
- **Unicode and fonts:** Bangla conjuncts, mathematics notation, and mixed
  Bangla/English cards must render, search, sort, and export correctly.
- **Cross-platform packaging:** Windows, macOS, and Linux installers, signing,
  updates, and file associations can consume release time.
- **Performance:** Analytics and search must not slow review on large decks.

### 10.3 Trust and safety risks

- **Privacy claims:** "Offline" must mean no hidden analytics, crash uploads,
  or AI calls. Any optional network feature needs explicit consent and a
  visible indicator.
- **Student safety:** If sharing is added later, minors' data and contact
  features require careful design. The first release avoids social features.
- **Academic integrity:** Mock tests are for practice. ScholarDesk should not
  market itself for cheating, leaked questions, or exam misconduct.
- **Accessibility:** Colour-only answer states, tiny text, and keyboard traps
  would exclude students. Contrast, focus order, and scalable text are core
  quality, not polish.

### 10.4 Sustainability risks

- A free open-source suite still needs maintenance, issue triage, packaging,
  documentation, and security fixes.
- GitHub stars do not equal retained students. Release notes, screenshots,
  sample decks, and a clear README matter for discovery on GitHub, Reddit,
  Hacker News, and Product Hunt.
- Support burden rises if importers promise too much. Publish supported
  formats and known losses.

## 11. Validation plan before building broadly

1. **Five-student desk test:** Give HSC/SSC-style sample notes to five
   students; measure time from install to first review and first focus
   session.
2. **Backlog test:** Simulate 14 days away; ask whether the recovery plan
   feels calm or punitive.
3. **Import test:** Import CSV, Markdown, and an Anki deck; report exactly
   what carried over and what did not.
4. **Offline test:** Disable networking; complete planning, note-to-card,
   review, focus, mock test, analytics, backup, and restore.
5. **Bangla test:** Create, search, review, and export Bangla cards with mixed
   English and mathematics notation.
6. **Modest-PC test:** Measure cold start, search, and review latency on an
   older laptop profile.
7. **Mock-to-card test:** Sit a timed test, convert mistakes into cards and
   tasks, and confirm they appear in Tomorrow's queue.

Success is not feature count. Success is a student opening ScholarDesk
tomorrow because today's queue is clear, finite, and theirs.

## 12. Bottom line

The market is crowded with flashcard apps, AI generators, focus timers, note
tools, and MCQ banks. It is not crowded with a free, offline, no-account
desktop suite that joins planning, focus, SRS review, notes-to-cards, mock
tests, and analytics while treating the student's data as the student's
property.

That is ScholarDesk's opening. Build the daily loop first, prove import/export
and offline behaviour, keep generation inspectable, and let Bangladesh
board-exam students shape the exam-planning details without turning the app
into a content library.

## 13. Sources

All sources accessed **2026-12-16** unless a different checking date is stated
in the source summary above. URLs are copied verbatim from search or GitHub
CLI results.

### 13.1 Anki, flashcards, and scheduling

- Bord, Anki alternatives (2026): http://hellobord.com/blog/anki-alternatives
- LongTerMemory, Best Anki Alternatives in 2026: https://longtermemory.com/b/best-anki-alternatives/
- TLDR This, 7 best Anki alternatives: https://tldrthis.com/compare/anki-alternatives
- Brainscape vs Anki, Reddit discussion summary: https://www.trustmebro.reviews/vs/brainscape-c557c7b1-vs-anki-abe55708
- Nibomo, Best Open-Source Flashcard Apps in 2026: https://nibomo.com/blog/best-open-source-flashcard-apps-2026/
- FSRS vs SM-2, DecksMD: https://decksmd.app/fsrs/vs-sm2/
- FSRS vs SM-2, Active Recalling: https://activerecalling.com/blog/fsrs-vs-sm2
- What Is FSRS, Memly: https://memly.ai/en/blog/memly-fsrs6-algorithm
- What is FSRS, Flangu: https://flangu.app/blog/what-is-fsrs/
- FSRS Algorithm Explained, CuaderNote: https://cuadernote.com/en/blog/fsrs-algorithm-explained/

### 13.2 Pricing and study-app comparisons

- Best Study Apps for College Students in 2026: https://www.edutrion.com/blog/best-study-apps-for-college-students
- Best Study Apps, MindoMax: https://www.mindomax.com/best-study-apps-for-students
- Anki vs Quizlet vs RemNote (2026): https://www.topic-breakdown.com/compare/anki-vs-quizlet-vs-remnote-for-studying
- PDF to flashcards (2026): https://notibo.net/blog/best-pdf-to-flashcards-app
- Quizlet alternatives for students (2026): https://hellobord.com/blog/quizlet-alternatives-for-students
- Forest App Alternatives: https://still.sendafun.com/blog/forest-app-alternative
- 5 Best Forest Alternatives in 2026: https://appbreakup.com/alternatives/forest
- Best Note Taking Apps (2026): https://www.edutrion.com/blog/best-note-taking-apps-for-work-study-second-brains
- Obsidian vs Notion for Students: https://scholarsail.com/blog/obsidian-vs-notion-for-students
- Notion vs Obsidian pricing/offline/AI: https://techno-witch.com/notion-vs-obsidian/
- Obsidian vs Notion for Students, Collegiated: https://collegiated.com/digital/apps-and-productivity/obsidian-vs-notion-for-students/
- Notion vs Obsidian, Omnifeed: https://omnifeed.com/comparisons/notion-vs-obsidian/

### 13.3 Local-first and Hacker News signals

- Data Sovereignty and Local-First Architecture in 2026: https://www.hakanilyas.com.tr/en/blog/veri-egemenligi-yazilim-2026-local-first-mimari-119-en
- Software Is Quietly Moving Back to Your Device: https://blog.mnmnote.com/posts/local-first-own-your-data-2026
- Evolution of Local-First Web Architecture in 2026: https://mrsinternet.com/the-evolution-of-local-first-web-architecture-scaling-performance-and-privacy-in-2026/
- Why Local-First Became 2026's Privacy Buzzword: https://daftei.com/blog/posts/local-first-apps-privacy-trend-2026/
- Five Tools for Next Week, including Olumino, OpenTodo, and Super Productivity: https://posts.big5.uk/5-productivity-tools-for-next-week-nov-29-2026
- Build a local-first flashcard reviewer with FSRS: https://2daybuilds.co.uk/builds/build-a-local-first-flashcard-reviewer-with-fsrs/
- Show HN summary, AI quizzes/flashcards/annotations: https://news.chathome.org/news/show-hn-app-to-read-and-learn-faster-ai-quizzes-flashcards-annotations-BBOlMvbp?locale=en

### 13.4 Product Hunt launches

- Turbo AI: https://www.producthunt.com/products/turbo-ai-turbolearn-ai-2
- ClutchPrep: https://www.producthunt.com/products/clutchprep
- Studievriendje.nl: https://www.producthunt.com/products/studievriendje-nl?launch=studievriendje-nl
- Study Sprout: https://www.producthunt.com/products/study-sprout
- Decks: https://www.producthunt.com/p/decks-2/decks-5
- Prismara: https://www.producthunt.com/p/prismara-study-companion/prismara-ai-study-companion
- StudyVisually: https://www.producthunt.com/products/studyvisually
- Lurna: https://www.producthunt.com/products/lurna?utm_source=oghunt&utm_medium=referral&utm_campaign=view&launch=1055536
- open-study: https://www.producthunt.com/p/open-study/open-study

### 13.5 Bangladesh SSC/HSC context

- Khata: https://khata.io/
- Smriti: https://smriti.study/
- Pathshala MCQ: https://pathshalamcq.com/
- HSC Prostuti on the App Store: https://apps.apple.com/us/app/hsc-prostuti-mcq-model-test/id6844929680
- Online Learning in Bangladesh: https://acad.khansland.com.bd/blog/online-learning-in-bangladesh-platforms-challenges-and-how-to-succeed-cxcfz
- HSC Math Guide 2026 on Google Play: https://play.google.com/store/apps/details/HSC_higher_math_solution?id=com.classnotebd.hschighermathsolution&hl=en-US
- All Class Guide Book on Google Play: https://play.google.com/store/apps/details?id=com.academicschool.allclassguidebook&hl=en-us&gl=us
- MCQ Boss listing: https://debuts.app/apps/mcq-boss

### 13.6 GitHub repositories and ecosystem lists

Star counts in section 4.2 were retrieved with `gh` on 2026-12-16.

- Anki: https://github.com/ankitects/anki
- AnkiDroid: https://github.com/ankidroid/Anki-Android
- Obsidian Spaced Repetition plugin: https://github.com/st3v3nmw/obsidian-spaced-repetition
- FSRS for Anki: https://github.com/open-spaced-repetition/fsrs4anki
- Logseq: https://github.com/logseq/logseq
- AppFlowy: https://github.com/AppFlowy-IO/AppFlowy
- AFFiNE: https://github.com/toeverything/AFFiNE
- Joplin: https://github.com/laurent22/joplin
- SiYuan: https://github.com/siyuan-note/siyuan
- Super Productivity: https://github.com/super-productivity/super-productivity
- Obsidian releases: https://github.com/obsidianmd/obsidian-releases
- Pomotroid: https://github.com/Splode/pomotroid
- Catime: https://github.com/vladelaina/Catime
- Pomatez: https://github.com/zidoro/pomatez
- TomatoBar: https://github.com/ivoronin/TomatoBar
- Nibomo flashcards open-source app: https://github.com/kirill-markin/flashcards-open-source-app
- Fern local-first productivity app: https://github.com/atabits/fern
- Open-source Obsidian alternatives, Enlisted: https://enlisted.directory/alternatives/obsidian
- Open-source Obsidian alternatives, findarepo: https://findarepo.com/alternatives/obsidian/
- Open-source Obsidian alternatives, OpenSourcePicks: https://opensourcepicks.com/alternatives/obsidian
- Open-source Notion alternatives, CloudJod: https://cloudjod.com/alternatives/notion
- Open-source Obsidian alternatives, OSS Software: https://osssoftware.org/alternatives/obsidian/
- Self-hosted flashcards directory entry: https://selfhost.directory/project/flashcards-open-source-app
- Studydeck self-hosted flashcards: https://dangercorn.net/studydeck
