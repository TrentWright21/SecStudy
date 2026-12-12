# Implementation plan

Phases follow the project spec. A phase is complete only when its features work and their tests pass. Status lives in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Phase 1: Research and architecture

- Verify exam version, format, weights; capture objectives as data; design schemas; write docs.
- **Accept when:** RESEARCH, SOURCES, EXAM_OBJECTIVES, CURRICULUM_MAP, ARCHITECTURE and this plan exist; the blueprint validates; every sub-topic is scheduled on a curriculum day.

## Phase 2: Application foundation

- Next.js app, design tokens (dark default, light option), collapsible sidebar with all 18 sections, search.
- IndexedDB storage, autosave, export/import/reset, schema versioning.
- Onboarding (dates, minutes, weekdays, experience, version, AI and sync explanations).
- Dashboard from real data only.
- Vitest and Playwright set up.
- **Accept when:** a fresh browser can onboard, reload and keep its settings; export then import round-trips; unit tests cover scheduling, storage and migration; build passes.

## Phase 3: Vertical slice (Day 4: CIA, AAA, non-repudiation)

- Full lesson with all spec sections, two interactive visuals, 15 flashcards, 12 questions (6 inline checks).
- Guided session with timer, pause/resume, blocks, autosave, resume after reload, completion.
- Flashcard review with FSRS and keyboard shortcuts; due cards in session review.
- Mastery updates visible on the Objectives page.
- Contextual "Explain this" calling the tutor endpoint when configured, with a clear disabled state otherwise.
- **Accept when:** a Playwright test completes onboarding → Day 4 session → knowledge checks → flashcards → completion, reloads, and sees saved progress and updated mastery, with AI disabled.

## Phase 4: Curriculum content

- Author all lessons in CURRICULUM_MAP (about 45 lessons), plus the networking refresher.
- Interactive visuals listed in the spec (OSI, segmentation, firewall rules, TLS, PKI chain, hashing, federation, Zero Trust, IR lifecycle, and more).
- Acronym dictionary and reference library mapped to objectives.
- **Accept when:** `npm run validate:content -- --strict` reports every objective at least "authored", with no warnings.

## Phase 5: Practice and labs

- Question bank ≥ 500 original practice questions plus a reserved pool for 5 mock exams (≥ 450 more, so mocks never reuse practice items). Diagnostic of 50.
- 30+ labs and 40+ PBQs, guided and exam modes, partial credit, auto-grading. (Done: 42 PBQs; 41 labs, built by grading the lesson simulations rather than writing new scenarios. See PROJECT_STATUS.md.)
- 300-400+ flashcards; custom cards; cards from missed questions.
- Quiz builder (domain, weak topic, difficulty, missed, unseen, bookmarked, timed).
- Mock exams: realistic (90 min, uninterrupted) and split modes; flagging, navigation, confirmation, results with remediation plan.
- **Accept when:** scoring and timing tests pass; e2e covers a PBQ and a full mock exam.

## Phase 6: AI tutor

- Provider adapters (OpenAI, Anthropic, OpenAI-compatible) behind one interface; streaming; modes (Teach Me, ELI-beginner, Deep Dive, Quiz Me, Socratic, Scenario, Exam Coach, Explain My Mistake).
- Retrieval: objective/metadata filtering and keyword scoring over verified content, citing lesson and objective IDs.
- Supabase auth for deployed use; persistent rate limiting; usage dashboard with token estimates clearly marked as estimates.
- **Accept when:** request validation, auth/fail-closed, and rate-limit tests pass; e2e verifies the app works with AI disabled.

## Phase 7: Adaptive learning and analytics

- Weak-area recommendations with explanations; automatic review scheduling for declining objectives.
- Readiness page with conservative benchmarks.
- Analytics: study time, consistency, radar, heatmap, mock trends, accuracy by topic/difficulty, retention, PBQ trends; weekly report.
- **Accept when:** analytics read only from stored events (tested with fixtures).

## Phase 8: Hardening and deployment docs

- Accessibility pass (keyboard, contrast, landmarks), responsive checks, security review, full e2e suite, production build, Vercel guide.

## Session order used so far

This first session delivered Phase 1, the Phase 2 foundation and the Phase 3 vertical slice. See PROJECT_STATUS.md for exactly what works.
