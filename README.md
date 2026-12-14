# Security+ Academy

A personal study app for the CompTIA Security+ **SY0-801 (V8)** exam: a 60-day plan at about an hour a day, built-in lessons, interactive diagrams, practice questions, spaced-repetition flashcards, progress tracking and an optional AI tutor.

It runs on your own computer. Your progress is stored in your browser (IndexedDB), and nothing is sent anywhere unless you turn on the optional AI tutor.

> **Status:** in progress. Lessons with interactive exercises exist for every exam objective (Days 4-50), along with a 50-question diagnostic, 516 practice questions, 645 flashcards (and you can write your own, or make one from any question you missed), five full-length mock exams, each with 90 reserved questions and three performance-based questions on one 90-minute clock, 51 performance-based questions in all (simulations such as firewall rules, log analysis and incident response sequencing, at least one for every exam objective) with guided and exam modes, and 41 graded labs on the Interactive Labs page (the lessons' simulations, each with a scenario, tasks, hints, solutions and automatic grading). The 15 performance-based questions that open the mock exams are held back from practice until their exam has been sat, so 36 are open for practice from the start, at least one for every exam objective. See [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) for exactly what works and what was tested.

## Requirements

- **Node.js 20.9 or newer** (22 LTS recommended). Download from <https://nodejs.org>.
- Git.
- A modern browser (Chrome, Edge or Firefox).

## Run it on Windows

Open **PowerShell** (or Windows Terminal) and run:

```powershell
git clone https://github.com/<your-account>/security-plus-academy.git
cd security-plus-academy
npm install
npm run dev
```

Then open <http://localhost:3000>. The first visit walks you through setup (start date, exam date, study days).

To stop the server press `Ctrl+C`.

The same commands work in macOS and Linux terminals.

### Run the faster production build locally

```powershell
npm run build
npm run start
```

The AI tutor is always off in this mode (see below).

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000. Other devices on your network can open it too |
| `npm run dev:local` | The same server, reachable from this computer only. Use this one when the AI tutor is on |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then runs the TypeScript compiler |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright). Run `npx playwright install chromium` once first |
| `npm run validate:content` | Checks every lesson, question, flashcard and curriculum day against the official objectives. Add `-- --strict` to fail on warnings |
| `npm run docs:generate` | Regenerates docs/EXAM_OBJECTIVES.md and docs/CURRICULUM_MAP.md from the content files |

## Your data

- Progress lives in this browser's IndexedDB. Clearing site data deletes it.
- **Settings → Export JSON** saves everything (sessions, answers, flashcard schedule, your own flashcards, notes) to a file. **Import JSON** restores it. Export regularly.
- **Settings → Reset** deletes everything after you type `RESET`.
- Exports never contain API keys.

## Optional AI tutor

The app is complete without AI. If you want the tutor:

1. Copy the template: `Copy-Item .env.example .env.local` (PowerShell) or `cp .env.example .env.local`.
2. Open `.env.local` in an editor and set `AI_ENABLED=true`, `AI_PROVIDER`, `AI_MODEL` and the matching key (`ANTHROPIC_API_KEY` or `OPENAI_API_KEY`).
3. Start the app with `npm run dev:local` and open <http://localhost:3000>. This keeps the server reachable from this computer only, which is what you want while it holds a key.

Where the tutor appears once it is on:

- **AI Tutor page:** a chat with seven modes, grounded in the lesson text of the objective you pick. Conversations are saved in your record and listed under the chat.
- **Inside a lesson:** "Ask the tutor" opens a panel beside the lesson (over it on a phone). It can summarize the lesson, quiz you, review one of your notes, or write flashcards you can add to your own cards with one press.
- **Dashboard:** the Study coach card gives one short piece of advice for today, only when you press its button.
- **Buttons in place:** "Explain this lesson differently", "Explain my mistake" after a wrong answer, and "Walk me through this lab".
- **Settings:** the AI tutor card shows whether it is on, the provider and model, the limits, today's requests and tokens, and the last seven days.

What is sent to your provider: your message, up to the last four exchanges of the conversation, the lesson or objective in focus with matching lesson text, and a short **progress summary** (your next study day and days to the exam, the objectives you have studied, your five weakest objectives with their scores, the five questions you most recently got wrong, flashcards due and recall rate, and mock exam percentages). The summary holds no name and no dates, and you can switch it off under "What is sent to the AI provider" below any chat. One of your notes is sent only when you attach it there.

Cost and limits:

- Every request can cost money on your provider account. `AI_MAX_REQUESTS_PER_DAY` (default 100) caps requests a day, counted in a small file (`.data/ai-usage.json`, git-ignored) so restarting the app does not reset it. `AI_MAX_OUTPUT_TOKENS` (default 1200) caps the length of a reply.
- The token counts in Settings come from the provider when it reports them and are otherwise a rough estimate, marked as one.
- A **spending estimate** is shown only if you copy your model's two prices from your provider's price page into `AI_PRICE_INPUT_PER_MTOK` and `AI_PRICE_OUTPUT_PER_MTOK`. It is tokens times those prices, never your bill: the provider's billing page is the record of what you are charged.

Rules the app enforces:

- Keys are read only on the server. They are never sent to the browser, stored in IndexedDB, logged or shown.
- `.env.local` is git-ignored. Never commit it, and never paste a key into a chat or issue.
- The tutor only runs on a local development server. Production builds and Vercel deployments refuse AI requests until sign-in is added (see [docs/SECURITY.md](docs/SECURITY.md)).
- The tutor only answers the app's own pages, opened at a `localhost` address. If you open the app from a phone or another computer by its network address, everything else works and the tutor says why it will not answer.
- The tutor is disabled during exam-mode question sets, mock exams and exam-mode performance-based questions.

## Documentation

- [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md): what works, what doesn't, and what's next
- [docs/RESEARCH.md](docs/RESEARCH.md) and [docs/SOURCES.md](docs/SOURCES.md): exam facts and where they came from
- [docs/EXAM_OBJECTIVES.md](docs/EXAM_OBJECTIVES.md) and [docs/CURRICULUM_MAP.md](docs/CURRICULUM_MAP.md): generated objective and curriculum maps
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- [docs/CONTENT_GUIDELINES.md](docs/CONTENT_GUIDELINES.md): how to write lessons and questions
- [docs/SECURITY.md](docs/SECURITY.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Disclaimer

This is an independent study tool, not affiliated with or endorsed by CompTIA. All questions are original; no exam dumps or copyrighted question banks are used. Readiness benchmarks are the app's own conservative guidance, not CompTIA criteria, and the app never predicts a scaled score or a probability of passing.
