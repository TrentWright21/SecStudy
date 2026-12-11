# Project status

_Last updated: 2026-12-11._ Keep this file current: it is how work resumes in a new session.

## Summary

Phases 1-3 are done and Phase 4 (lessons) has started. The app runs end to end for **Day 4 (CIA, AAA, non-repudiation)**, **Day 5 (control categories and types, defense in depth, least privilege, Zero Trust principles)** and the **50-question diagnostic** (days 1-2). Objective 1.1 is now fully covered (status "authored"). Every other day has its plan, timing and objectives, but its lesson is not written yet; the app says so instead of showing filler.

## Verified checks (run 2026-12-11, Linux, Node 22)

| Check | Result |
|---|---|
| `npm run lint` | Clean, 0 problems |
| `npm run typecheck` | Clean |
| `npm test` | 6 files, 45 tests passed |
| `npm run build` | Succeeded (Next.js 16.5.1, Turbopack) |
| `npm run test:e2e` | 3 tests passed (Day 4 session, export, Day 5 control grid), using the system Chrome via `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome` (Playwright's own browser download was blocked by this environment's network) |
| `npm run validate:content` | 0 errors; 27 objectives, 118 sub-topic groups, 60 days, 2 lessons, 74 questions, 30 flashcards. Warnings list the lessons not written yet |

Not yet run on Windows. The commands are cross-platform (no shell-specific scripts).

## What works

- **Onboarding**: name, start and exam dates, minutes per day, study weekdays, experience level, schedule preview, plain explanations of AI and cloud sync (no key entry anywhere).
- **Dashboard** from real data: days to exam, current day, hours, streak, today's plan, domain mastery, due cards, milestones, recent activity.
- **Scheduling**: 60-day template mapped onto your study days; missed days roll forward; the exam date never moves automatically; overload warnings suggest a later date.
- **Today's session**: timed blocks (review, learn, practice, check, reflect), pause/resume, active-time tracking, autosave every 15 s and on page hide, resume after reload, completion that updates the schedule and saves the reflection as a note.
- **Day 4 lesson** (status "authored"): overview, foundation, technical sections with deep dives, two interactive diagrams (CIA classifier, AAA flow), real-world scenario (fictional company), exam focus, confusions, terminology, memory aids, 6 knowledge checks, summary, verified sources.
- **Diagnostic**: 50 original questions across all 27 objectives (8 multiple-response, 7 with exhibits), exam mode, weighted lightly in mastery.
- **Flashcards**: FSRS scheduling (ts-fsrs), keyboard shortcuts, due/difficult/bookmarked queues, browse and add.
- **Question bank**: filters (domain, objective, difficulty, unanswered, missed), feedback or no-feedback mode, partial credit for multiple response. Only 24 practice/lesson-check questions exist so far (all objective 1.1).
- **Objectives page**: coverage matrix with content counts and mastery with reasons.
- **Weak areas, readiness, analytics**: computed from your answers and reviews only. Readiness shows benchmark checks, never a pass probability or scaled score.
- **Notes**: create, edit, delete, tags, search, Markdown preview and export.
- **Settings**: edit plan and theme, AI status, export/import JSON with validation and migration, reset with typed confirmation.
- **Acronyms and reference**: built from authored content, labeled as partial.
- **AI tutor (optional)**: Anthropic, OpenAI and OpenAI-compatible adapters, streaming, modes, grounding in verified content, strict request validation, daily limit, refusal in exam mode. Fails closed in production and on Vercel. Never tested against a live provider (no key was used in this build).
- **Day 5 lesson** (status "authored"): control categories and types as worded in SY0-801, defense in depth, least privilege (SP 800-53 AC-6), Zero Trust principles (SP 800-207), interactive 12-control category/type grid, 12 questions, 15 flashcards.

## Not built yet (shown honestly in the app)

- Lessons for the remaining days (about 44 lessons) and their questions/flashcards. Targets: 500+ practice questions, 300-400 flashcards.
- Labs (30+), PBQs (40+), mock exams (5+ from a reserved pool), remediation sets. Session blocks of these kinds show "not built yet" with a manual "Mark block done".
- Supabase cloud sync and auth; persistent rate limiting; AI usage dashboard.
- Custom flashcards and cards from missed questions.

## Known limitations

- Sub-topic terms in `content/objectives/sy0-801.ts` were extracted from the official PDF with an automated reader; titles and weights were checked by hand. Spot-check terms against the PDF.
- The Day 10 tools list (TPM, HSM, etc.) is inferred from SY0-701 wording (see RESEARCH.md).
- In-memory AI rate limiting is only correct for a single local dev server.

## Next steps (in order)

1. Code is on GitHub at TrentWright21/SecStudy (`main`).
2. Run the app on Windows and confirm `npm install`, `npm run dev` and `npm test`.
3. Phase 4: write lessons in curriculum order: days 6-11 (rest of domain 1), then domain 2. Day 3 (networking refresher) needs a schema change first: lessons and questions currently require an exam objective, and the refresher maps to none, each with 10+ questions and 10+ flashcards, validated by `npm run validate:content`.
4. Phase 5: mock exam engine and reserved pool, then PBQ engine.
5. Phase 6/7: Supabase auth and sync before any deployment with AI.

## Git log

- `1b335d0` Research docs, SY0-801 blueprint, 60-day curriculum, content schemas, engines
- `da43718` App shell, Day 4 vertical slice, diagnostic, all pages, AI tutor endpoint (fail-closed)
- `80384e3` Unit and e2e tests, env template, README, docs
- (this commit) Day 5 lesson: controls, defense in depth, least privilege, Zero Trust; control grid
