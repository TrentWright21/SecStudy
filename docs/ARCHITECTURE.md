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
  labs/                 labs: schema, grading, records, integrity checks, the tutor walk-through prompt
  analytics/            figures for the Analytics page and the weekly report (pure, from stored state)
  readiness/            benchmarks, overall count, study areas and recommended actions for the Exam Readiness page (pure)
  reference/            the Reference Library: section definitions resolved against lesson content, their checks, search (pure)
  validation/           content validator
  ai/ retrieval/        the tutor: provider adapters, request schema, prompts, who may call (origin.ts), usage counts and
                        the daily cap (usage.ts pure, usage-store.ts the file), the progress summary (learner.ts on the
                        server, learner-summary.ts in the browser), chat helpers (chat.ts); retrieval/ grounds answers
  security/             the response headers sent with every answer (headers.ts, used by next.config.ts)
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
| `srs{}` | FSRS card state per flashcard (+ bookmark, and a personal note of up to 2,000 characters set by `setCardNote`). A card's review history is not stored here: `cardHistory` (`lib/state/cards.ts`) reads it from `reviewLog[]` |
| `customCards[]` | The learner's own flashcards (added in schema version 6): id (`cc-…`), front, back, note, an optional topic (an objective or prerequisite id, used for filtering only), the question the card was made from if any (at most one card per question), created and updated times. Its FSRS state is in `srs{}` under the same id |
| `reviewLog[]` | Every flashcard rating with prior retrievability. A review of the learner's own card is logged with `objectiveId: "custom"`, so it can never match an objective |
| `lessons{}` | Lesson progress: started, completed, sections viewed, time |
| `notes[]` | Markdown notes with tags. A note may carry a `lessonId` or a `questionId`: set by "Add a note" on a lesson or under a question's explanation (`components/notes/attach-note.tsx`), and by the end-of-day reflection (the day's first lesson). `lib/state/notes.ts` holds the pure rules: cleaning, `notesFor`, what the Notes page shows for an attachment, the filter and the Markdown export |
| `bookmarks` | `questions[]`: ids of bookmarked questions, which the Question Bank can draw a quiz from. `flashcards[]` is unused: a card's bookmark is kept on its entry in `srs{}` |
| `reschedules{}` | Manual template-day to date overrides |
| `labs[]` | Lab attempts (added in schema version 4): lab id, where it was run (the Labs page, or a lesson or study day), the graded result of each task (right, total, retries, time), which hints were opened, which solutions were opened before their task was graded, start, last-change and finish times. Whether a task was met or a lab passed is not stored; it is recomputed from these |
| `pbqs[]` | Performance-based question attempts (added in schema version 3): PBQ id, mode (guided or exam), the response to each part, which hints were opened, how many part checks were made, start and last-change times, active time, submission time. No score is stored; it is recomputed from the responses |
| `exams[]` | Mock exam sittings (added in schema version 2): form, mode (one sitting or split), the question order served, answers, flags, time per item, limit, start time, banked active time, running-since timestamp, submission time, whether time ran out. Schema version 5 added the performance-based section: `pbqIds` (the PBQs served, in order) and `pbqResponses` (the response to each part of each PBQ); `index`, `flagged` and `timeMs` cover the PBQs as well as the questions. A sitting from an older file gets an empty section. Results are always recomputed from the stored answers and responses; no score is stored |

Content (objectives, lessons, questions, cards, labs, PBQs, exams) is static and versioned in Git, keyed by stable IDs (`les-1-1-cia-aaa`, `q-1-1-004`, `fc-1-1-010`) and always tagged with `examVersion`.

**Prerequisite topics.** Lessons, questions and flashcards are filed under an exam objective (`1.1` to `5.6`) or under a prerequisite topic, numbered under a pseudo-domain `0` (`0.1`, sub-topics `0.1.a` ...) and listed in `content/objectives/prerequisites.ts`. A prerequisite topic is not part of the blueprint: `ObjectiveIdSchema` and `DomainIdSchema` still accept exam ids only, and curriculum days, PBQs, labs and exam forms use those, so none of them can name a prerequisite. Prerequisite content lives in the same arrays as the rest (`LESSONS`, `QUESTIONS`, `FLASHCARDS`), and an answer to a prerequisite question is an ordinary attempt with `objectiveId: "0.1"`, so no schema version changed. Its questions stay out of mastery, readiness, coverage, weak areas and every quiz picker, and its cards stay out of mastery, because those iterate over the blueprint's objectives and domains (reviews of its cards are counted in the readiness benchmark for flashcard recall, like those of any written card); the two places that iterate over attempts or questions directly filter it by `isPrerequisite` (`firstAttemptSuccess` in `lib/state/derived.ts`, and the Question Bank's "All domains"). Screens never print a prerequisite id as an objective number: `topicLabel`, `topicTitle` and `topicColor` in `lib/content/index.ts` give the label, title and color for either kind of id. The validator counts prerequisite content apart and enforces the boundary (`lib/validation/validate.ts`); `tests/unit/prerequisites.test.ts` holds the tests.

**Quizzes.** `lib/quiz/builder.ts` holds the Question Bank's rules as pure functions: `PRACTICE_BANK` (practice and lesson-check pools only), `matchingQuestions(filter, history)` (scope, objective, difficulty, and all / never answered / missed last time / bookmarked), `drawQuiz` (a random draw of the size asked for), `quizLimitMs` (no limit, exam pace from the blueprint, or a custom number of minutes) and `filterFromQuery` (links such as `/questions?objective=2.5`). The weak-topic scope reads `weakAreas` in `lib/state/derived.ts`, the same list the Weak Areas page shows. A quiz is not stored: `QuestionSet` saves each answer as an ordinary attempt (`context: "quiz"`) when it is given, and with `limitMs` it runs a clock and ends the set when the clock reaches zero, leaving unanswered questions unsaved. Its summary carries the questions served and the attempts, which the bank's results screen uses to show every answer.

**The learner's own flashcards.** `lib/state/cards.ts` gives one view, `deckCard(state, id)`, over the two kinds of card: the written ones (static content, `FLASHCARD_BY_ID`) and the learner's own (`customCards[]`, ids starting `cc-`). Everything that shows or schedules a card by id goes through it (the reviewer, `introduceCards`, `reviewCard`, `dueCardIds`, the Flashcards page filter), so both kinds share the queues and FSRS. Own cards are kept out of the figures that describe exam readiness in two places: `reviewCard` logs their reviews under the topic `"custom"`, and `masteryAll` builds each objective's cards from the written cards only, so they reach no mastery score; `flashcardRetention` in `lib/state/derived.ts` leaves them out of the recall benchmark and reports how many it left out. `cardDraftFromQuestion` builds the draft for "Make a flashcard from this question" (`components/flashcards/make-card.tsx`), `customCardProblems` holds the rules the form and the actions share, and `addCustomCard`, `updateCustomCard` and `deleteCustomCard` are the state changes. `dueCardIds` skips a schedule whose card no longer exists.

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
5. Manual reschedules (`reschedules`: template day to date, set with the Move control on the Roadmap) override automatic placement: the day goes on the chosen date, that date is taken out of the dates the other days are spread over, and a chosen date that has passed without the day being done is ignored. `rescheduleProblem` is the one rule for which dates can be chosen (today up to the day before the exam, any weekday, not a finished day); the form and the `rescheduleDay` action both use it.
6. `nextDay` is the first day not yet done in date order, and it is the day the dashboard and Today's Session serve. Without a manual move it equals `currentDay` (the lowest-numbered day not done); with one it follows the learner's order.

Because placement is recomputed from today each time, missing days never pushes the plan past the exam date indefinitely.

**Dates.** Timestamps are stored as UTC ISO strings. A calendar date shown to the learner, or compared with the plan, is always the date in the browser's time zone: `toISODate(date)` for a `Date`, `localDate(iso)` for a stored timestamp (`lib/scheduling/dates.ts`). Never cut a stored timestamp with `.slice(0, 10)`: that is the UTC date, which in U.S. time zones is the next day for anything done in the evening. `tests/unit/local-dates.test.ts` runs in U.S. Central time to hold this.

## Mastery

`lib/mastery/mastery.ts`. A documented heuristic, **not** a validated predictive model.

- **Accuracy**: each answer's score weighted by difficulty (foundational 0.7, intermediate 1.0, advanced 1.25, exam 1.4), recency (14-day half-life) and first attempt (retries count 0.6). Diagnostic answers count at 0.3 weight.
- **Retention**: mean FSRS retrievability of the objective's reviewed flashcards.
- **Score** = 75% accuracy + 25% retention (accuracy only if no cards reviewed).
- **Levels**: Not started → Introduced (lesson started or fewer than 3 questions) → Learning (<60) → Developing (60-74) → Proficient (75-89) → Mastered (90+).
- **Evidence gates**: Proficient needs 6+ distinct questions; Mastered needs 10+ including 2+ advanced/exam-level correct.
- **Review needed**: a Developing-or-better objective whose card recall falls below 70%, whose last correct answer is 21+ days old, or whose recent accuracy drops below 60%.
- Every result carries `reasons[]` that the UI shows, so the learner can see why. At "review needed" it also carries `slipping[]`, the decay rules that fired, which the daily review prints as its reason.
- Completing a lesson alone never goes beyond Introduced.
- **PBQs**: exam-mode PBQ results count for every objective the PBQ exercises. Each PBQ adds 0.1 of weight, up to 0.2 in total, with the same recency half-life and the same 0.6 factor for repeats; the accuracy figure becomes a blend of question accuracy and the PBQ average by that weight. PBQs alone never produce a score, and guided attempts are not counted. The reason line says how many PBQs were counted and at what weight.

## Daily session

A curriculum day is a list of blocks (default 10 review / 25 learn / 10 practice / 10 check / 5 reflect). The session page runs a timer (pause/resume, active time only), walks the blocks, saves continuously, and can be resumed after closing the browser. Due flashcards are pulled into the review block automatically, and the lesson's cards are introduced into the deck when the learn block starts.

**What a block serves.** A block's `ref` names what it runs: a lesson (learn, check), a PBQ set, a mock exam form, or, on a remediation block, the mock exam whose weakest objectives it drills. `blockQuestions` in `lib/state/derived.ts` is the one place that decides which question set a block serves (diagnostic half, lesson check, cumulative quiz, weak-topic quiz, mixed quiz of unseen questions, a drill on the weakest review objective, or a drill on a mock exam's weakest objectives). The selection rules themselves are pure functions in `lib/scheduling/review-sets.ts`. The session page freezes the set when the block opens.

**Blocks with content of their own.** Some blocks run neither a lesson nor a question set. The plan names their content with a constant from `lib/scheduling/block-refs.ts`: `orientation` (Day 1's first block, `components/learning/orientation.tsx`), `sprint-cards` (Day 59's flashcard block: acronym, port and formula cards chosen by `sprintCardIds`), and five closing blocks in `components/learning/closing-blocks.tsx`: `confidence-check` (Day 1), `diagnostic-results` (Day 2), `exam-review` (Days 52, 55, 58), `exam-day-checklist` (Day 59) and `readiness-review` (Day 60). `SPECIAL_REFS` lists which names each kind of block may use, and the validator rejects any other. The components hold no figures of their own: the orientation reads the blueprint, the plan and the verified sources, and the closing blocks read derived values in `lib/state/derived.ts` (`calibration`, `diagnosticResult`, `remediationBasis`, `sittingPaces`) and the shared benchmark rows in `components/readiness/benchmarks.tsx`. A closing block without such a name shows the ordinary end-of-day summary.

**Results before moving on.** `completeBlock` normally marks a block complete and moves to the next one. A block that ends on a result (a quiz, a drill, the diagnostic) calls it with `stay: true` as the set finishes, so the block is recorded as complete at once and its result stays on screen; the learner moves on with a button (`goToBlock`). A PBQ block works the same way through its own results screen.

**Daily review questions** (`lib/scheduling/daily-review.ts`, pure; `dailyReviewFor` in `lib/state/derived.ts` feeds it). On a day that teaches a lesson, the review block runs the due flashcards and then a few questions on earlier topics. This is the app's answer to spec section 23: reviews for topics whose retention is declining, daily work adjusted to weaknesses without touching the day's new lesson, and a stated reason for each topic.

- *Topics*: at most two (`REVIEW_TOPICS`), two questions each (`REVIEW_QUESTIONS_EACH`). First, one topic from the Weak Areas list (`weakAreas`, the one weak-topic rule): topics at "review needed" before the others, and inside each group the topic left longest without practice, so weak topics take turns. Second, the first objective on the day's `reviewObjectiveIds` that can be served; if the plan lists none, a second weak topic. A topic is never taken twice.
- *Reason*: every pick carries one. Slipping: the mastery engine's decay rules (`slipping[]`). Weak: the score, how many different questions it rests on and the level; or, when the topic is weak only because fewer than six different questions have been answered (`PROFICIENT_MIN_QUESTIONS`), that fact. Planned: the day's plan and when the topic was first taught.
- *Questions*: practice and lesson-check pools only, from lessons of earlier days that are finished, never today's lesson, never a question answered since the session started. Order: missed last time, then answered right longest ago, then never answered. The exception is a topic weak for want of evidence, which gets never-answered questions before old right answers. Never-answered questions are otherwise kept back because Days 53 and 60 are built on them.
- *Prerequisite*: apart from the two topics, one prerequisite question whose latest answer is wrong is added at the end, oldest miss first. It counts toward no score, like every prerequisite answer.
- *Which days*: only days with a lesson and a plain review block. Review and exam days have their own drills on weak topics, and Day 50 leaves the objectives of its own cumulative quiz alone.
- *Answers* are ordinary answers (context `session`): they move mastery like any other, which is how a slipping topic recovers.
- The block ends on the questions' result. It can still be marked complete without answering, and the flashcards can be left for later.

## Mock exams

- **Forms** are content: `content/exams/forms.ts` lists five forms, each a list of question ids from the reserved pool (`pool: "mock"`, files `content/exams/mock-N-dD.ts`, ids `q-D-O-NNN` whose hundreds digit is the form number) and a list of three PBQ ids (`pbqIds`). Reserved questions are part of the question index so they can be scored and reviewed, but every selector that serves practice filters by pool, so they appear only in their exam.
- **Blueprint** (`lib/exams/blueprint.ts`): 90 questions are split across the domains by the official weights with the largest-remainder method (14/22/17/24/13), and a form has `MOCK_EXAM_PBQS` (three) performance-based questions. `formStatus` says whether a form matches exactly, in both; only then can it be started. Nothing tops a form up from another pool.
- **Attempt** (`lib/exams/attempt.ts`): pure transitions on one `ExamAttempt` (answer, answer a PBQ part, flag, go to, pause, resume, checkpoint, reopen, submit). The items of a sitting are `examItems(a)`: the PBQs, then the questions; `index` points into that list, and time is credited to the item on screen. A one-sitting exam is timed on the wall clock from its start. A split exam banks active time, like a study session, and counts only time spent on the exam screen.
- **Results** (`lib/exams/results.ts`): recomputed from the stored answers each time: totals, by domain, by objective, weakest objectives, pacing, and the readiness benchmark (85% or more of the questions fully correct, compared on raw counts, on 2 of the 3 most recent full-length first sittings). `scoreExamPbqs` scores the performance-based section with `lib/pbq/score.ts`; it is a separate result and nothing adds the two together. `pacing` takes the time spent on the PBQs out of the even pace for the questions.
- **State** (`lib/state/actions.ts`): `startExam`, `answerExam`, `answerExamPbq`, `submitExam` and the rest wrap those transitions. Only one exam can be open, and it can be cancelled only while `examUntouched`. Submitting records each answered question as an attempt with context "exam", and records each PBQ of the sitting as an exam-mode `PbqAttempt` with the id `examPbqAttemptId(examId, pbqId)`, untouched ones included, so the PBQ statistics, the PBQ benchmark and mastery need no special case for exams.
- **Held back** (`EXAM_FORM_OF_PBQ` in `lib/content`, `practicePbqs` in `lib/pbq/stats.ts`): a PBQ that opens a form is left off the PBQ page, is not named on the objectives page and is skipped by the Day 56 picker until the learner has an attempt at it, which happens when that exam is submitted. The validator rejects a PBQ on two forms, on a form and a study-day set, and two PBQs of one domain on a form, and warns when a form's PBQs are estimated at more than a third of the exam time.
- **Screens** (`components/exams/*`): `MockExam` chooses between the start screen, `ExamRunner` and `ExamResults`. `ExamRunner` shows a PBQ through `ExamPbq`, which reuses the PBQ part editors with no labels, hints, checks or submit button. `ExamResults` shows the section in its own card and opens `PbqReview` for a PBQ on request. It is used by `/exams` and by the exam block of a study session.

## Performance-based questions

- **Content** (`content/pbqs/`): a PBQ is a scenario, optional exhibits, one to four parts and a worked solution, tagged with a format (twelve, listed in `PBQ_FORMAT_LABEL`), objectives, lessons and sources. `content/pbqs/index.ts` also lists the **sets** that study days run; a `pbq` block's `ref` names a set, or `pbq-weakest`.
- **Five part kinds** (`lib/pbq/schema.ts`) cover every format: `match` (give each slot an option; with `reuse` it sorts into groups, with `zones` it draws the slots inside network zones), `order` (items with a rank; equal ranks may come in either order), `select` (pick the items that apply, as a list or as lines of a log), `form` (fields set from a list, or typed numbers with a tolerance) and `firewall` (an ordered rule table graded by what it does, using `lib/firewall/evaluate.ts`: first match wins, then an implicit deny).
- **Scoring** (`lib/pbq/score.ts`, pure): each part has points and is graded in units. Match: one unit per slot. Order: one per step that sits in a position its rank allows. Select: right picks minus wrong picks, over the number that apply, never below zero. Form: one per field. Firewall: requirements newly met minus requirements broken, over the requirements that were not met by the starting table; any rule table that meets every requirement earns full credit. A part left exactly as it was found earns nothing. These rules are the app's own: CompTIA says only that some PBQs may give partial credit, and the result screen says so.
- **Integrity** (`lib/pbq/integrity.ts`): `pbqProblems` rejects an answer key that names a missing option, a pairing that cannot be completed, a firewall whose model solution fails its own requirements or whose starting table already passes, and similar faults. The content validator runs it, checks objectives, lessons and verified sources, that no PBQ is on two sets, that every `pbq` block names a set, and that a set's lessons are taught on or before the day that runs it.
- **Two modes**: guided practice has a hint for each part and a "Check this part" button that marks only what the learner entered; exam mode shows nothing before submission, and the state actions themselves refuse hints and checks in exam mode. The worked solution, the accepted answers and a reason for each unit appear after submission in both modes.
- **State** (`lib/state/actions.ts`): `startPbq`, `answerPbq`, `revealPbqHint`, `notePbqCheck`, `tickPbq`, `submitPbq`, `discardPbq`. One open attempt per PBQ; responses pass through `sanitizeResponse`, so nothing a part does not offer can be stored.
- **Statistics** (`lib/pbq/stats.ts`): `pbqOutcomes` scores every submitted attempt and marks the first submitted attempt at each PBQ. Guided and exam results are kept apart. The readiness benchmark is an 80% average over at least 8 exam-mode first attempts. `pickWeakestPbqs` serves the "weakest objectives" block (Day 56): unseen PBQs first, weakest objective first, and PBQs that belong to an exam-mode set or open a mock exam are held back until that set or exam has been sat.
- **Screens** (`components/pbq/*`): `parts.tsx` has one editor per part kind (drag and drop, with select-then-place and arrow buttons as the keyboard and touch path), `PbqPlayer`, `PbqReview`, and `PbqSetRunner`, which runs a set inside a study session: guided sets show each review at once, exam-mode sets hold every result until the last PBQ is submitted. `/pbq` lists every PBQ open for practice (`practicePbqs`: all but those held for a mock exam not yet sat) with both modes and the learner's history.
- **Tutor**: the tutor is off while an exam-mode PBQ is open and was changed in the last 20 minutes (`pbqExamInProgress`), the same way it is off during a mock exam.

## Labs

- **What a lab is** (`lib/labs/schema.ts`, `content/labs/lab-dD.ts`): one simulation from `components/diagrams` presented as a graded exercise. The content gives it an id (`lab-D-NNN`), a scenario, an objective, one to six tasks (id, title, success criterion, hint, solution, optional pass mark), objectives, the lesson that shows the same simulation, a difficulty, a time estimate and sources. A simulation belongs to at most one lab. `LAB_BY_ID` and `LAB_BY_COMPONENT` in `lib/content` are the lookups.
- **The simulation grades** (`components/labs/lab-context.tsx`): a graded part of a simulation carries a task id and reports "right of total" to a `LabHost` taken from React context. `Sorter`, `Sequencer` and `LineFlagger` in `components/diagrams/kit.tsx` take a `task` prop and report on their first check; custom parts call `useLabTask` (report once), `useFirstTries` (one point per item, first answer to each item counts) or `useFirstResults` (several points per item, first check of each item counts). Each part also registers its answer key (`LabKeyItem[]`); `useLabKey` registers a key for a part that is not on screen from the start. With no host above it, a simulation behaves exactly as it did before labs existed.
- **Grading** (`lib/labs/score.ts`, pure): `gradeLab(lab, attempt)` gives each task its fraction, pass mark, whether it was reached and whether it is met. A task is met when its first completed try in the attempt reaches the pass mark (`LAB_PASS_PCT` = 80, or the task's `passPct`) and its solution was not opened before it was graded. A lab is passed when every task is met in one attempt. `flagResult` scores a line-flagging part as lines found minus lines wrongly flagged. `pctOf` rounds down, so a result just under a mark never shows as the mark.
- **State** (`lib/state/actions.ts`): `openLab`, `recordLabTask`, `revealLabHint`, `revealLabSolution`, `discardLab`. One open attempt per lab. The first report for a task is its result; later reports only add to `retries`. A report with no checks, or more right than checks, is dropped. An attempt is finished when every task of the lab has a result; finished attempts are history and cannot be changed or discarded. No attempt is created until something worth recording happens (a task graded, a hint or a solution opened).
- **Records** (`lib/labs/stats.ts`): `labRecord` gives a lab's status (new, in progress, completed, passed), its best and first finished attempts and its open attempt; `summarizeLabs` gives the counts on the Labs page; `labsForObjective` serves the objectives page. Lab results feed nothing else: mastery, weak areas and readiness ignore `labs[]`, because a lab shows feedback as the learner works.
- **Screens** (`components/labs/*`): `useLabRun(lab, context)` binds a run to the store and returns the host, the grade, the registered keys and `restart`. `LabRunner` (the Labs page) shows the scenario, the objective, the task list with criteria, hints and solutions (`lab-tasks.tsx`), then the simulation inside a `LabHostProvider`. `LabVisual` wraps a simulation shown in a lesson or a study day's practice block, records the work as an attempt with context `session`, and shows a one-line status with a link to the lab. A simulation's own on-screen state is not persisted, only the task results.
- **Integrity** (`lib/labs/integrity.ts`, `lib/validation/validate.ts`): a lab's id must match the domain of its first objective; ids, titles, task ids and simulations may not repeat; the lab's lesson must show its simulation, and its objectives and sources must be among that lesson's. `tests/unit/lab-content.test.ts` reads each simulation's source and requires the task ids it reports to equal the task ids its lab lists, each used once.
- **Tutor** (`lib/labs/tutor.ts`): `labTutorPrompt` builds the "Walk me through this lab" request from the title, scenario and task criteria. Hints and solutions are never included, and it is clipped to the tutor's message limit.

## Analytics

- **Figures** (`lib/analytics/analytics.ts`, pure): every function takes the stored `AppState`, the clock and a filter, and returns rows. Nothing is stored for the page. The filter is `{ range, domain, objective }` (`7d`, `30d` or `all`; `cleanFilter` makes any value safe, and a chosen objective sets its own domain). `analyticsWindow` turns a range into local dates ending today; "all" starts at the plan's start date or the first recorded activity, whichever is earlier, and is capped at 400 days. Weeks start on Monday (`weekStartOf`).
- **Rules, each stated in the function's comment and repeated on the page**: study time is the study-day timer, split evenly between the objectives the session's curriculum day teaches (`OTHER_TIME` for days that teach none); a planned date is a study weekday in Settings from the start date to today, before the exam date and not after the 60th day was completed (`plannedDateTest`); a date's status is one of completed, studied, missed, pending, extra or rest (`dailyCompletion`); mastery views are today's mastery and take no date range; accuracy is credit earned over answers from every source, without prerequisite answers (`scopedAttempts`); recall counts only reviews of a card seen before; the mock exam trend is the percentage fully correct and is never converted to a scaled score; the completion estimate carries forward the study days completed in the last `PACE_WINDOW_DAYS` (14).
- **Weekly report** (`lib/analytics/weekly-report.ts`, pure): `weeklyReport(state, now, weeksBack)` returns the week's figures and four lists of `ReportLine` (achievements, missed goals, weak areas, adjustments). Each sentence is chosen by a fixed rule; the thresholds are `REPORT_RULES`. `reportText` gives the plain-text form the Copy button uses. No model is involved.
- **Charts** (`components/analytics/`): `chart-kit.tsx` has the shared pieces (`ChartCard` with its chart-or-table toggle, `DataTable`, `Legend`, `ChartTip`, `StatTile`, axis and grid styles); `charts.tsx` has the Recharts charts; `grids.tsx` has the ones built from plain elements (time bars, accuracy meters, the mastery heatmap, the day strip, the missed-concepts table); `weekly-report-card.tsx` is the report. Every chart has a text alternative and, where it has rows, a table view of the same numbers. Where the page moves cards around under a filter, each card has a React key, so its toggle state stays with it.
- **Colour** (`app/globals.css`): `--chart-1` and `--chart-2` are the two series colours, `--chart-quiet` and `--chart-axis` the recessive ones, `--seq-1` to `--seq-5` a single-hue ramp for the heatmap with `--seq-ink-1` to `--seq-ink-5` as the text colour on each step, all defined for both themes (in the dark theme more is lighter). They were checked with a palette validator against each theme's background: lightness band, chroma, separation under simulated colour-vision deficiency, and contrast. The one warning is the light theme's orange at 2.88:1 against white, which is why two-series charts carry a legend and a table view. Text is never drawn in a series colour, and status colours are not used for series.
- **Tests**: `tests/helpers/analytics-history.ts` builds one nine-day history with known answers; `tests/unit/analytics.test.ts` checks every figure against it by hand-computed values, and `tests/e2e/analytics.spec.ts` loads the same history into the browser under a fixed clock in U.S. Central time.

## Exam readiness

- **One module** (`lib/readiness/readiness.ts`, pure): the Exam Readiness page, the Day 60 readiness review and the dashboard all read it. Thresholds are in `READINESS_RULES`.
- **Benchmarks** (`readinessBenchmarks`): six checks, each `met`, `not-met` or `no-data` (not measurable yet), with the wording shown on screen. The mock exam and PBQ rules stay in `lib/exams/results.ts` and `lib/pbq/stats.ts`.
- **Overall** (`overallReadiness`): a count of benchmarks met and nothing else. It is never a score or a probability; a unit test rejects such wording. `all-met` only when every benchmark is met, `nothing-yet` when none can be measured.
- **By domain and objective**: `domainReadiness` (mastery, objectives with enough evidence, the domain's share of the latest full-length sitting, verdict against 80%); `objectiveReadiness` (mastery, whether six different questions are answered, whether it is taught). An objective is taught when every study day whose lesson is filed under it is completed (`taughtObjectiveIds`); the days come from the lessons, not from a day's `objectiveIds`, because a review day lists objectives it does not teach.
- **Areas** (`studyAreas`): the union of three rules, each giving its own reason: the Weak Areas rule (`weakAreas` in `lib/state/derived.ts`), the three objectives missed most in the latest mock exam (`weakestObjectives`, the same three a remediation day drills), and objectives taught but with thin evidence. Order: weak areas in their own order, then the exam's, then thin evidence by domain weight.
- **Actions** (`recommendedActions`): fixed rules in a fixed order (plan, evidence, domains, mock exams, PBQs, flashcards, unseen questions), each with a link. Mock exam and PBQ actions wait until those days are reached or one has been attempted.
- **Other figures**: `coverageSummary` (days, lessons, objectives taught and evidenced, plus `completionEstimate` from the analytics module), `unseenByWeek` (credit on first attempts per Monday week, null for a week with none), `practiceExamAverage` (first sittings only, a raw percentage).
- **Screens**: `app/(app)/readiness/page.tsx` reuses the analytics pieces (`ChartCard`, `StatTile`, `ExamTrendChart`, `MasteryHeatmap`) and adds `WeeklyUnseenChart`; `components/readiness/benchmarks.tsx` has the benchmark rows and `VerdictIcon` (an icon whose accessible name is the verdict, so color never carries it alone).

## Reference library

- **Sections are pointers, not text** (`content/references/library.ts`, `REFERENCE_SECTIONS`). A section has a title, a one-line summary and `picks`: a lesson id, optionally the names of the terms and often-confused pairs to take from it (a pair is named `"A ~ B"`, as the lesson writes its two sides; left out means all, an empty list means none), and optionally flashcard ids shown as a quick-facts table. It holds no definition of its own.
- **One module** (`lib/reference/library.ts`, pure; content is passed in). `buildLibrary` resolves the pointers into `ReferenceSection`s: terms and pairs with the lesson's own text, the lessons with their study day, and `topicIds`, the objectives (or prerequisite topics) of those lessons and cards. `referenceProblems` reports a pointer that does not resolve, a term or pair that a section would show twice, a repeated id or title and an empty section; the content validator runs it and also requires every lesson to belong to a section. `sectionsForLesson`, `sectionsForTopic`, `searchLibrary`, `filterSection` and `sectionCounts` serve the screens.
- **Registry**: `REFERENCE_LIBRARY` and `REFERENCE_SECTION_BY_ID` in `lib/content/index.ts` are built once from the lessons, flashcards and curriculum.
- **Screens**: `components/reference/section-view.tsx` draws one section and is used by both the Reference page (`app/(app)/reference/page.tsx`, open section in `?section=<id>`) and the panel a lesson opens (`components/reference/reference-panel.tsx`, the `ReferenceButton` in `LessonView`). The panel is a dialog over the lesson, so a study session's block and timer are untouched; it opens on `sectionsForLesson(...)[0]`. The Objectives page lists `sectionsForTopic` for each objective, and the search dialog indexes section titles.
- **Why pointers**: the library can never disagree with a lesson or cite something the lesson does not, and a lesson edit that renames a term fails `npm run validate:content` instead of silently dropping the line.

## AI tutor

- Single route handler `app/api/tutor/route.ts`. Keys are read from server env only (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`); there is no `NEXT_PUBLIC_` key and keys never enter client bundles, storage or logs.
- `AI_ENABLED=false` by default. Provider and model come from `AI_PROVIDER` and `AI_MODEL`; no model ID is hardcoded. Limits: `AI_MAX_REQUESTS_PER_DAY` and `AI_MAX_OUTPUT_TOKENS`, read by `lib/ai/config.ts`.
- **Fail closed**: in a production deployment, the endpoint refuses requests unless an authentication mechanism is configured. Until Supabase auth exists, this means AI works only on a local development server (`npm run dev` or `npm run dev:local`); a production build (`npm start`) refuses too.
- **Callers** (`lib/ai/origin.ts`, `callerProblem`): the endpoint answers only a JSON request from the app's own page at a localhost address, checked from the Host, Content-Type, Origin and Sec-Fetch-Site headers before the body is read. This is what keeps another web site in the same browser from spending the key.
- **Order of a request**: enabled, caller, size (64 KB), JSON, schema, exam mode, then the daily cap. Only a request that passes all of them is counted and reaches the provider. Responses stream as plain text.
- **Daily cap and usage** (`lib/ai/usage.ts` pure, `lib/ai/usage-store.ts` server-only): one JSON file of counts per local date (`.data/ai-usage.json`, or `AI_USAGE_FILE`), written whole and swapped in. `reserve` counts a request before the provider is called; when the reply ends the route calls `record` with the provider's counts (`streamCompletion`'s `onUsage`, from Anthropic's final message, OpenAI's `response.completed`/`response.incomplete` event, or a compatible server's usage chunk when it sends one), or an estimate at four characters a token, or `recordFailure`. `GET /api/tutor` adds `usage` (today, remaining, the last 7 days, the owner's prices or null, and whether the file could be written) to the status.
- **Grounding**: the client sends ids (lesson, objective, question) plus the learner's message; the server looks up verified content from the registry and includes it as clearly delimited, untrusted reference text.
- **Progress summary** (`learner` in the request): built in the browser by `learnerSummary(state, now)` (`lib/ai/learner-summary.ts`) from `scheduleFor`, `weakAreas`, `dueCardIds`, `flashcardRetention` and `examSittings`, as ids and numbers only (`LearnerSummarySchema`, strict). The server words it with `renderLearner` (`lib/ai/learner.ts`). Sent while `state.tutor.shareProgress` is on (default on; switch under every chat).
- **Note** (`note` in the request): one of the learner's notes, chosen in the chat, cut to 2,000 characters by `noteForRequest`. In the prompt its angle brackets are spelled out so it cannot leave its block.
- **Prompt** (`lib/ai/prompt.ts`): a system prompt per mode (`TUTOR_MODES`: the seven chat modes, `explain-mistake`, `explain-this`, and `summarize`, `flashcards`, `review-note`, `coach`), and a user turn of blocks: `reference_material`, then `learner_progress` and `learner_note` when present, all marked untrusted, then the message.
- **Screens**: `components/ai/tutor-chat.tsx` (`TutorChat`) is the one conversation component: mode list, starter buttons, history (`historyFor`: whole pairs, newest four), the "What is sent to the AI provider" box with the sharing switch and the note picker, and suggested flashcards (`parseFlashcards` reads "Q:"/"A:" lines; "Add to my cards" goes through `addCustomCard`). It saves each finished conversation with `saveTutorChat`. Used by the AI Tutor page (with the saved list; `?chat=<id>` opens one) and by `components/ai/tutor-panel.tsx`, the side panel in `LessonView` (beside the lesson on screens 1200 px and wider, where `html[data-tutor-panel="open"]` pads the page; over it below that). `components/ai/study-coach.tsx` is the dashboard card (one request, on a press, saved as the single coach conversation). `components/ai/usage-card.tsx` is the Settings card. `AskTutor` (one-shot buttons in lessons, questions, exam results and labs) is unchanged.
- **Saved conversations**: `state.tutor.chats` (schema version 7): up to 20, of up to 40 turns, newest kept; one coach conversation. Deleted from the AI Tutor page.
- Off while a mock exam or an exam-mode PBQ is being sat: the tutor page, the panel, the coach and the contextual buttons say so, the client marks any request `examMode`, and the endpoint answers 403. This depends on the browser's own state, so it is a study aid, not a security boundary.
- **Tests**: `tests/unit/tutor-route.test.ts` drives the route against a stand-in chat-completions server started in the test. Browser tests (`tests/e2e/tutor.spec.ts`) answer `/api/tutor` themselves with `tests/helpers/tutor-mock.ts`, because the built app they run against keeps the real tutor off.

## Security notes

See [SECURITY.md](SECURITY.md). Response headers, including the content security policy, are built by `lib/security/headers.ts` and applied to every path in `next.config.ts`; the policy names the app's own address only, so a new outside host (for example Supabase) has to be added there.

## Accessibility and layout rules

- Text never takes a series or status colour directly. A coloured label passes its colour as `--tone` and uses the `tone-text` class (`app/globals.css`), which darkens it in the light theme. Filled buttons use `bg-accent-solid`, not `bg-accent`.
- A link inside running text carries `hover:underline`; the stylesheet underlines every such link at rest.
- A button's `aria-label`, when it has one, must contain the button's visible text.
- A container that scrolls (a wide table, an exhibit) is focusable: `tabIndex={0}`, and a `role="region"` with a name when it is a table.
- Every screen has one `h1`; a screen that shows its title another way has a visually hidden one.
- `tests/e2e/accessibility.spec.ts` opens every page and several states with a filled-in record (`tests/helpers/full-record.ts`) and fails on any checker finding, sideways scrolling, policy violation or page error. Add new pages to `PAGES` and new click-reached screens to `STATES`.
