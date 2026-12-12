# Architecture

## Goals that drive the design

1. **Works offline, alone, for free.** Local mode needs no account, database or AI key.
2. **Content is data.** Lessons, questions and flashcards live in `content/` as typed modules validated by Zod, never inside React components.
3. **Honest numbers.** Every metric is computed from stored events. Nothing is hardcoded or invented.
4. **One deployable Next.js app.** No microservices, no separate API server, no vector database.

## Stack

| Layer | Choice | Version (installed 2026-12-11) | Why |
|---|---|---|---|
| Framework | Next.js App Router | 16.5.1 | Pages plus server route handlers for AI in one app; deploys to Vercel |
| UI | React | 19.3.1 | |
| Language | TypeScript, `strict: true` | 5.x | |
| Styling | Tailwind CSS | 4.3 | CSS-variable theme tokens for dark/light |
| Components | Own components in `components/ui`, written in the shadcn/ui style (copy-in, Tailwind, accessible) | - | The shadcn CLI pulls from a registry host this build environment cannot reach. Components follow the same pattern, so real shadcn components can be dropped in later. |
| Icons | lucide-react | 1.x | |
| Charts | Recharts | 3.x | Analytics |
| Validation | Zod | 4.x | Content schemas, persisted state, import files, AI requests |
| State | Zustand | 5.x | Small client store around pure action functions |
| Local storage | IndexedDB through `idb` | 8.x | Durable browser storage with a backup slot |
| Spaced repetition | ts-fsrs (FSRS) | 5.4.x | Documented algorithm; 6.x needs Node 24, 5.4 supports Node 20+ |
| AI | `openai`, `@anthropic-ai/sdk` (server only) | 7.x / 1.x | Official SDKs |
| Unit tests | Vitest | 5.x | |
| E2E tests | Playwright | 1.66 | |
| Diagrams | Custom SVG + React components | - | Mermaid is planned only where a static flow diagram is enough; interactive visuals are hand-built |

## Directory layout

```
app/                    routes (App Router). (app)/ group holds the sidebar shell.
  api/tutor/route.ts    the only server endpoint: AI tutor (disabled unless configured)
components/
  ui/                   buttons, cards, progress ring, badges...
  layout/               sidebar, top bar, theme
  dashboard/ learning/ diagrams/ flashcards/ exams/ pbq/ labs/ analytics/ ai/
content/
  objectives/           SY0-801 blueprint (domains, objectives, sub-topics)
  curriculum/           60-day template plan
  lessons/ questions/ flashcards/ labs/ pbqs/ exams/ references/
lib/
  content/              Zod schemas + registry (the only place UI reads content from)
  state/                AppState types, pure actions, derived views, zustand store
  storage/              StorageAdapter (IndexedDB, memory; Supabase planned), migrations, import/export
  scheduling/           calendar mapping and missed-day rebalancing
  srs/                  FSRS wrapper
  mastery/              mastery heuristics
  scoring/              question scoring and partial credit
  exams/                mock exam blueprint, attempt transitions, results
  pbq/                  performance-based questions: schema, responses, scoring, integrity checks, statistics
  validation/           content validator
  ai/ retrieval/        tutor provider adapters and grounding (Phase 6)
scripts/                validate-content.ts, generate-docs.ts
tests/unit, tests/e2e
docs/
```

Network+ later: add `content/objectives/n10-xxx.ts` and a curriculum module, extend `ExamVersionSchema`. Engines (scheduling, SRS, mastery, scoring) take content as input and are certification-agnostic.

## Data model

All of a learner's progress is one versioned document, `AppState` (`lib/state/types.ts`):

| Field | Holds |
|---|---|
| `schemaVersion` | Integer; migrations in `lib/storage/migrate.ts` upgrade older exports |
| `profile`, `settings` | Name, onboarding time, start/exam dates, minutes per day, study weekdays, experience, theme |
| `sessions[]` | Study sessions: template day, date, active ms (pauses excluded), running-since timestamp, current block, completed blocks, reflection |
| `attempts[]` | Every question answer: question, objective, selection, correct, score (partial credit), difficulty, first attempt, confidence, context, time taken |
| `srs{}` | FSRS card state per flashcard (+ bookmark, personal note) |
| `reviewLog[]` | Every flashcard rating with prior retrievability |
| `lessons{}` | Lesson progress: started, completed, sections viewed, time |
| `notes[]`, `bookmarks` | Markdown notes with tags, links to lessons or questions |
| `reschedules{}` | Manual template-day to date overrides |
| `pbqs[]` | Performance-based question attempts (added in schema version 3): PBQ id, mode (guided or exam), the response to each part, which hints were opened, how many part checks were made, start and last-change times, active time, submission time. No score is stored; it is recomputed from the responses |
| `exams[]` | Mock exam sittings (added in schema version 2): form, mode (one sitting or split), the question order served, answers, flags, time per question, limit, start time, banked active time, running-since timestamp, submission time, whether time ran out. Results are always recomputed from the stored answers; no score is stored |

Content (objectives, lessons, questions, cards, labs, PBQs, exams) is static and versioned in Git, keyed by stable IDs (`les-1-1-cia-aaa`, `q-1-1-004`, `fc-1-1-010`) and always tagged with `examVersion`.

Why one document instead of many tables: two months of daily study produces a few thousand small records (well under a few MB), which IndexedDB handles easily. One document makes export, import, backup and migration trivial and atomic. Cloud sync maps it onto rows (below).

### Persistence

- `IndexedDBAdapter` writes the state under key `current` and copies the previous value to `backup` in the same transaction. If `current` fails validation on load, `backup` is used.
- Saves are debounced (400 ms) and flushed on page hide. The session timer checkpoints elapsed time every 15 s so a closed tab loses at most a few seconds.
- Export writes `{ app, exportedAt, schemaVersion, state }` JSON. Import runs migrations then full Zod validation and rejects bad files with a readable message.
- Reset requires typing a confirmation phrase and offers an export first.

### Cloud sync (planned, Phase 2b)

Optional Supabase mode will implement the same `StorageAdapter` interface:
- Supabase Auth (email magic link) for identity.
- Table `progress(user_id uuid primary key references auth.users, state jsonb, schema_version int, updated_at timestamptz)` with row-level security `user_id = auth.uid()` for select/insert/update.
- Last-write-wins with an `updated_at` check, plus merge of append-only arrays (`attempts`, `reviewLog`, `sessions`) by ID to avoid losing work done on two devices.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` reach the browser; both are designed to be public and RLS enforces isolation.

Not built yet; the Settings page says so.

## Scheduling

`lib/scheduling/schedule.ts` maps the 60 template days to calendar dates:

1. Completed template days stay on the date they were completed.
2. Remaining days are placed on remaining study dates (from today, on preferred weekdays, before the exam date).
3. Enough dates: one session per date, spare dates become buffer days at the end.
4. Too few dates (missed days): sessions are spread evenly so some dates hold two, the plan is flagged **overloaded**, and the app explains how many sessions remain versus days, and the earliest exam date that restores one session per day. **The exam date is never moved automatically.**
5. Manual reschedules override automatic placement.

Because placement is recomputed from today each time, missing days never pushes the plan past the exam date indefinitely.

## Mastery

`lib/mastery/mastery.ts`. A documented heuristic, **not** a validated predictive model.

- **Accuracy**: each answer's score weighted by difficulty (foundational 0.7, intermediate 1.0, advanced 1.25, exam 1.4), recency (14-day half-life) and first attempt (retries count 0.6). Diagnostic answers count at 0.3 weight.
- **Retention**: mean FSRS retrievability of the objective's reviewed flashcards.
- **Score** = 75% accuracy + 25% retention (accuracy only if no cards reviewed).
- **Levels**: Not started → Introduced (lesson started or fewer than 3 questions) → Learning (<60) → Developing (60-74) → Proficient (75-89) → Mastered (90+).
- **Evidence gates**: Proficient needs 6+ distinct questions; Mastered needs 10+ including 2+ advanced/exam-level correct.
- **Review needed**: a Developing-or-better objective whose card recall falls below 70%, whose last correct answer is 21+ days old, or whose recent accuracy drops below 60%.
- Every result carries `reasons[]` that the UI shows, so the learner can see why.
- Completing a lesson alone never goes beyond Introduced.
- **PBQs**: exam-mode PBQ results count for every objective the PBQ exercises. Each PBQ adds 0.1 of weight, up to 0.2 in total, with the same recency half-life and the same 0.6 factor for repeats; the accuracy figure becomes a blend of question accuracy and the PBQ average by that weight. PBQs alone never produce a score, and guided attempts are not counted. The reason line says how many PBQs were counted and at what weight.

## Daily session

A curriculum day is a list of blocks (default 10 review / 25 learn / 10 practice / 10 check / 5 reflect). The session page runs a timer (pause/resume, active time only), walks the blocks, saves continuously, and can be resumed after closing the browser. Due flashcards are pulled into the review block automatically, and the lesson's cards are introduced into the deck when the learn block starts.

## Mock exams

- **Forms** are content: `content/exams/forms.ts` lists five forms, each a list of question ids from the reserved pool (`pool: "mock"`, files `content/exams/mock-N-dD.ts`, ids `q-D-O-NNN` whose hundreds digit is the form number). Reserved questions are part of the question index so they can be scored and reviewed, but every selector that serves practice filters by pool, so they appear only in their exam.
- **Blueprint** (`lib/exams/blueprint.ts`): 90 questions are split across the domains by the official weights with the largest-remainder method (14/22/17/24/13). `formStatus` says whether a form matches exactly; only then can it be started. Nothing tops a form up from another pool.
- **Attempt** (`lib/exams/attempt.ts`): pure transitions on one `ExamAttempt` (answer, flag, go to, pause, resume, checkpoint, reopen, submit). A one-sitting exam is timed on the wall clock from its start. A split exam banks active time, like a study session, and counts only time spent on the exam screen.
- **Results** (`lib/exams/results.ts`): recomputed from the stored answers each time: totals, by domain, by objective, weakest objectives, pacing, and the readiness benchmark (85% or more fully correct, compared on raw counts, on 2 of the 3 most recent full-length first sittings).
- **State** (`lib/state/actions.ts`): `startExam`, `answerExam`, `submitExam` and the rest wrap those transitions. Only one exam can be open. Submitting also records each answered question as an attempt with context "exam".
- **Screens** (`components/exams/*`): `MockExam` chooses between the start screen, `ExamRunner` and `ExamResults`. It is used by `/exams` and by the exam block of a study session.

## Performance-based questions

- **Content** (`content/pbqs/`): a PBQ is a scenario, optional exhibits, one to four parts and a worked solution, tagged with a format (twelve, listed in `PBQ_FORMAT_LABEL`), objectives, lessons and sources. `content/pbqs/index.ts` also lists the **sets** that study days run; a `pbq` block's `ref` names a set, or `pbq-weakest`.
- **Five part kinds** (`lib/pbq/schema.ts`) cover every format: `match` (give each slot an option; with `reuse` it sorts into groups, with `zones` it draws the slots inside network zones), `order` (items with a rank; equal ranks may come in either order), `select` (pick the items that apply, as a list or as lines of a log), `form` (fields set from a list, or typed numbers with a tolerance) and `firewall` (an ordered rule table graded by what it does, using `lib/firewall/evaluate.ts`: first match wins, then an implicit deny).
- **Scoring** (`lib/pbq/score.ts`, pure): each part has points and is graded in units. Match: one unit per slot. Order: one per step that sits in a position its rank allows. Select: right picks minus wrong picks, over the number that apply, never below zero. Form: one per field. Firewall: requirements newly met minus requirements broken, over the requirements that were not met by the starting table; any rule table that meets every requirement earns full credit. A part left exactly as it was found earns nothing. These rules are the app's own: CompTIA says only that some PBQs may give partial credit, and the result screen says so.
- **Integrity** (`lib/pbq/integrity.ts`): `pbqProblems` rejects an answer key that names a missing option, a pairing that cannot be completed, a firewall whose model solution fails its own requirements or whose starting table already passes, and similar faults. The content validator runs it, checks objectives, lessons and verified sources, that no PBQ is on two sets, that every `pbq` block names a set, and that a set's lessons are taught on or before the day that runs it.
- **Two modes**: guided practice has a hint for each part and a "Check this part" button that marks only what the learner entered; exam mode shows nothing before submission, and the state actions themselves refuse hints and checks in exam mode. The worked solution, the accepted answers and a reason for each unit appear after submission in both modes.
- **State** (`lib/state/actions.ts`): `startPbq`, `answerPbq`, `revealPbqHint`, `notePbqCheck`, `tickPbq`, `submitPbq`, `discardPbq`. One open attempt per PBQ; responses pass through `sanitizeResponse`, so nothing a part does not offer can be stored.
- **Statistics** (`lib/pbq/stats.ts`): `pbqOutcomes` scores every submitted attempt and marks the first submitted attempt at each PBQ. Guided and exam results are kept apart. The readiness benchmark is an 80% average over at least 8 exam-mode first attempts. `pickWeakestPbqs` serves the "weakest objectives" block (Day 56): unseen PBQs first, weakest objective first, and PBQs that belong to an exam-mode set are held back until that set has been sat.
- **Screens** (`components/pbq/*`): `parts.tsx` has one editor per part kind (drag and drop, with select-then-place and arrow buttons as the keyboard and touch path), `PbqPlayer`, `PbqReview`, and `PbqSetRunner`, which runs a set inside a study session: guided sets show each review at once, exam-mode sets hold every result until the last PBQ is submitted. `/pbq` lists every PBQ with both modes and the learner's history.
- **Tutor**: the tutor is off while an exam-mode PBQ is open and was changed in the last 20 minutes (`pbqExamInProgress`), the same way it is off during a mock exam.

## AI tutor (Phase 6 design; minimal endpoint exists)

- Single route handler `app/api/tutor/route.ts`. Keys are read from server env only (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`); there is no `NEXT_PUBLIC_` key and keys never enter client bundles, storage or logs.
- `AI_ENABLED=false` by default. Provider and model come from `AI_PROVIDER` and `AI_MODEL`; no model ID is hardcoded.
- **Fail closed**: in a production deployment, the endpoint refuses requests unless an authentication mechanism is configured. Until Supabase auth exists, this means AI works only on a local `npm run dev` / `npm start` on localhost.
- Requests are Zod-validated, length-limited, rate-limited (in-memory for local use; a persistent limiter backed by Supabase is required before any deployment), time-limited, and output-token-limited. Responses stream.
- Grounding: the client sends only IDs (lesson, objective, question) plus the learner's question; the server looks up verified content from the registry and includes it as clearly delimited, untrusted reference text. No full study history is sent.
- Off while a mock exam is being sat (open and not paused): the tutor page and the contextual buttons say so, the client marks any request `examMode`, and the endpoint answers 403. This depends on the browser's own state, so it is a study aid, not a security boundary.

## Security notes

See [SECURITY.md](SECURITY.md).
