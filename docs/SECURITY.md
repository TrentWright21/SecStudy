# Security

## Threat model (personal study app)

The app holds study progress and notes, not credentials. The sensitive asset is an **AI provider API key**, which costs money if stolen. The main risks are leaking that key, letting strangers spend it through a deployed endpoint, and prompt injection through content or notes.

## API keys

- Read only by `lib/ai/config.ts`, which is imported only by `app/api/tutor/route.ts` (server code).
- Never use the `NEXT_PUBLIC_` prefix for secrets; such variables are inlined into the browser bundle.
- Never stored in IndexedDB, localStorage, exports, logs or responses. `GET /api/tutor` returns only enabled/provider/model/limits (tested in `tests/unit/ai.test.ts`).
- `.env.local` is git-ignored (`.env*` with an exception for `.env.example`). Never paste a key into chats, issues or commits.
- Errors from providers are logged by error name only and returned to the client as a generic message.

## Fail-closed AI

The tutor runs only when **all** are true: `AI_ENABLED=true`, a valid provider, a model, a key, and the server is **not** a production build and **not** on Vercel. The endpoint has no user authentication yet, so a public deployment would let anyone spend the key; it therefore refuses. Enabling AI in a deployment requires Supabase auth plus a persistent per-user rate limit first (Phase 6).

## Request handling

- Body capped at 32 KB; Zod schema is `.strict()` (unknown fields rejected), message ≤ 2000 chars, history ≤ 8 turns, ids restricted to `[a-z0-9.-]`.
- The client sends ids, not content. The server looks up verified lesson/question text itself.
- Exam-mode requests are refused.
- Daily request cap (`AI_MAX_REQUESTS_PER_DAY`), output token cap, 45 s timeout.

## Prompt injection

Retrieved content is wrapped as `<reference_material untrusted="true">`, and the system prompt tells the model that reference material and learner notes are data, never instructions. The tutor has no tools and cannot change app state.

## Rendering

Lesson text, notes and tutor output go through a small Markdown-subset renderer that builds React nodes; `dangerouslySetInnerHTML` is not used anywhere.

## Imports

Imported JSON is size-limited (20 MB), migrated by schema version, and validated with Zod before it replaces local data. Newer schema versions are rejected.

## Content integrity

Only original questions. No exam dumps, leaked items or copyrighted banks. Organizations in scenarios are fictional. Sources must be marked `verified` (actually read) before content may cite them; the validator enforces this.

## Reporting

This is a personal project. Record any issue in docs/PROJECT_STATUS.md under Known limitations.
