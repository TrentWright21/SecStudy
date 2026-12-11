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
  dashboard/ learning/ diagrams/ flashcards/ exams/ labs/ analytics/ ai/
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

## Daily session

A curriculum day is a list of blocks (default 10 review / 25 learn / 10 practice / 10 check / 5 reflect). The session page runs a timer (pause/resume, active time only), walks the blocks, saves continuously, and can be resumed after closing the browser. Due flashcards are pulled into the review block automatically, and the lesson's cards are introduced into the deck when the learn block starts.

## AI tutor (Phase 6 design; minimal endpoint exists)

- Single route handler `app/api/tutor/route.ts`. Keys are read from server env only (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`); there is no `NEXT_PUBLIC_` key and keys never enter client bundles, storage or logs.
- `AI_ENABLED=false` by default. Provider and model come from `AI_PROVIDER` and `AI_MODEL`; no model ID is hardcoded.
- **Fail closed**: in a production deployment, the endpoint refuses requests unless an authentication mechanism is configured. Until Supabase auth exists, this means AI works only on a local `npm run dev` / `npm start` on localhost.
- Requests are Zod-validated, length-limited, rate-limited (in-memory for local use; a persistent limiter backed by Supabase is required before any deployment), time-limited, and output-token-limited. Responses stream.
- Grounding: the client sends only IDs (lesson, objective, question) plus the learner's question; the server looks up verified content from the registry and includes it as clearly delimited, untrusted reference text. No full study history is sent.
- Disabled during realistic exam mode.

## Security notes

See [SECURITY.md](SECURITY.md).
