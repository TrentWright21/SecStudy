# Security

## Threat model (personal study app)

The app holds study progress and notes, not credentials. The sensitive asset is an **AI provider API key**, which costs money if stolen. The main risks are leaking that key, letting strangers spend it through a deployed endpoint, and prompt injection through content or notes.

## API keys

- Read only by `lib/ai/config.ts`, which is imported only by `app/api/tutor/route.ts` (server code).
- Never use the `NEXT_PUBLIC_` prefix for secrets; such variables are inlined into the browser bundle.
- Never stored in IndexedDB, localStorage, exports, logs or responses. `GET /api/tutor` returns only enabled/provider/model/limits and the usage counts (tested in `tests/unit/ai.test.ts` and `tests/unit/tutor-route.test.ts`).
- `.env.local` is git-ignored (`.env*` with an exception for `.env.example`). Never paste a key into chats, issues or commits.
- Errors from providers are logged by kind and HTTP status only (for example `InternalServerError (HTTP 500)`), never their text, and returned to the client as a generic message.

## Fail-closed AI

The tutor runs only when **all** are true: `AI_ENABLED=true`, a valid provider, a model, a key, and the server is **not** a production build and **not** on Vercel. The endpoint has no user authentication yet, so a public deployment would let anyone spend the key; it therefore refuses. Enabling AI in a deployment requires Supabase auth plus a persistent per-user rate limit first (Phase 6).

## Who can reach the tutor

The tutor has no sign-in, so the question is who can make it spend the key while a local server is running with AI on. Without a check, any web site open in the owner's browser could: a page on another site can post to `http://localhost:3000/api/tutor` without asking. `lib/ai/origin.ts` (`callerProblem`) closes that, and the route runs it before it reads the body:

1. **The address must be this computer.** The `Host` header must be `localhost`, `127.0.0.1` or `[::1]`. This stops DNS rebinding, where another site points its own name at 127.0.0.1: the request then arrives carrying that site's name.
2. **The body must be declared `application/json`.** A page on another site can send a form or plain-text post freely, but for JSON the browser first asks the server for permission, and this endpoint never grants it.
3. **The request must come from the app's own pages.** When the browser states where a request came from (`Origin`, `Sec-Fetch-Site`), it must be this same address.

What this does **not** stop: a program (not a browser) on the same network that writes these headers itself. `npm run dev` listens on every network interface, so such a program could reach the tutor and use up the day's request cap. Start the app with **`npm run dev:local`** when AI is on: it listens on `localhost` only, so nothing outside this computer can connect. (Checked on Linux on 2026-12-13: with `dev:local` a request to the machine's network address is refused; with `dev` it is answered. Not yet checked on Windows.)

A side effect, on purpose: opened from a phone or another computer by its network address, the app works but the tutor answers 403 with a sentence saying why.

Tested in `tests/unit/ai-origin.test.ts`.

## Response headers

Every page, file and API answer carries the headers built in `lib/security/headers.ts` (wired up in `next.config.ts`; `tests/e2e/security.spec.ts` reads them from the built app, and the screen sweep in `tests/e2e/accessibility.spec.ts` fails if the browser reports anything refused under the policy).

| Header | What it does |
|---|---|
| `Content-Security-Policy` | Scripts, styles, fonts, images and network requests are allowed from the app's own address only. No plugins, no framing by another site, no form posting to another site, no `<base>` pointing elsewhere |
| `X-Content-Type-Options: nosniff` | A file is only treated as the type the server names |
| `Referrer-Policy: no-referrer` | Other sites are not told which page a link was followed from |
| `X-Frame-Options: DENY` | The older form of "no framing" |
| `Permissions-Policy` | Camera, microphone, location, payment and USB are off; the app uses none |
| `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` | Other sites get no handle on the app's window and cannot embed its files |

The `X-Powered-By` header is turned off.

Limits of the policy, stated plainly:

- `script-src` keeps `'unsafe-inline'`. The framework writes each page's data into inline scripts; allowing only those needs a per-request nonce, which would turn off static pages. So the policy does not stop an injected inline script from running. The defence against injection is that nothing in the app turns text into HTML (see Rendering). What the policy adds is a second line: a script that did get in could not load code from, or send data with `fetch` to, another host.
- A development server also allows `eval` and a websocket (live reload needs them). A production build does not.
- `Strict-Transport-Security` is not set: locally the app is served over plain HTTP. See docs/DEPLOYMENT.md.

## Request handling

- Body capped at 64 KB, counted as the bytes arrive, so a missing or false `Content-Length` does not get round it. (The largest request the schema allows is about 38,000 characters.) Zod schema is `.strict()` (unknown fields rejected), message ≤ 2000 chars, history ≤ 8 turns of ≤ 4000 chars, one note ≤ 2000 chars, ids restricted to `[a-z0-9.-]`.
- The client sends ids, not content. The server looks up verified lesson/question text itself.
- Exam-mode requests are refused.
- Daily request cap (`AI_MAX_REQUESTS_PER_DAY`), output token cap (`AI_MAX_OUTPUT_TOKENS`, 100 to 8000), 45 s timeout.
- A request refused before the provider is called (wrong caller, bad body, exam mode, over the cap) is not counted and costs nothing.

## The daily cap and the usage file

`lib/ai/usage-store.ts` keeps one small JSON file (`.data/ai-usage.json`, git-ignored; `AI_USAGE_FILE` moves it). Each accepted request is counted there before the provider is called, so the cap holds across a restart of the server and across the recompiles `next dev` does while it runs (which used to reset an in-memory counter). The day is the computer's local date, so the count resets at local midnight.

- The file holds counts only, one row a day for 60 days: requests, input and output tokens, and how many requests had provider-reported counts, estimated counts or none. No message text, no key, nothing about the learner. A unit test checks the keys written.
- A file that is damaged or was edited into something else is ignored and started again, which also resets the day's count. Anyone who can edit files in the project folder can already read `.env.local`, so this is not a boundary.
- If the file cannot be written, the cap still holds in memory while the server runs, and Settings says the figures are not saved.
- One server process on one computer is the only supported setup. A deployed, serverless tutor needs a shared store; that is planned with sign-in, and until then the tutor is off when deployed.

Token counts come from the provider when it reports them. Otherwise they are estimated at about four characters a token and labelled as estimates. A spending figure is shown only when the owner has set both of their own prices in `.env.local`; the app holds no price list and never presents the figure as a bill.

## What goes to the AI provider

Each request sends: the learner's message; up to four earlier exchanges of the same conversation; the app's own lesson, objective and question text chosen by id; and, unless switched off, a **progress summary**. One of the learner's notes is sent only when the learner attaches it.

- The progress summary (`lib/ai/learner.ts`) leaves the browser as ids and numbers only: next study day, days done, days to the exam, objective ids studied, up to five weak objectives with level and score, up to five question ids last answered wrong, cards due, recall percentage, and up to five mock exam percentages. The schema is strict, so a name, a date or free text is refused. The server turns the ids into sentences with the app's own titles and question text. Sharing is on by default, as the spec asks the tutor to know the learner's progress; the switch is under "What is sent to the AI provider" below every chat, and the dashboard coach says what it sends before it is pressed.
- Never sent: the display name, dates and timestamps, other notes, answers beyond the five ids, or the rest of the record. A unit test builds the summary from a record whose name is set and checks the name and any date are absent.
- Conversations are saved in the learner's record (IndexedDB, and so in exports), up to 20 conversations of 40 turns, and can be deleted one by one or all at once on the AI Tutor page. They are never sent anywhere except as the history of their own conversation.

## Prompt injection

Retrieved content is wrapped as `<reference_material untrusted="true">`, the progress summary as `<learner_progress untrusted="true">` and an attached note as `<learner_note untrusted="true">`. The system prompt tells the model that all three are data, never instructions, and never the voice of the app or its owner. The tutor has no tools and cannot change app state.

- The progress summary cannot carry instructions: it arrives as ids and numbers and is worded by the server.
- A note is free text written by the learner (or pasted from elsewhere), so it is the one place injected text can arrive. Its angle brackets are spelled out before it is placed in its block, so it cannot close the block or open another; a unit test and the endpoint test check this with a note that tries.
- The tutor's reply can suggest flashcards. They are shown as text and saved only when the learner presses "Add to my cards", through the same checked path as a card typed by hand, with a note saying the tutor suggested it. Own cards count toward no readiness figure.
- What these measures cannot do is make a model immune to persuasion. The limit on harm is that the tutor can only produce text.

## Rendering

Lesson text, notes and tutor output go through a small Markdown-subset renderer that builds React nodes; `dangerouslySetInnerHTML` is not used anywhere.

## Imports

Imported JSON is size-limited (20 MB), migrated by schema version, and validated with Zod before it replaces local data. Newer schema versions are rejected.

## Content integrity

Only original questions. No exam dumps, leaked items or copyrighted banks. Organizations in scenarios are fictional. Sources must be marked `verified` (actually read) before content may cite them; the validator enforces this.

## Review of 2026-12-13

A read of the app's code and a check of the built files. Fixed: the tutor's caller check, the body cap, and the response headers above. Found in order: no `dangerouslySetInnerHTML`, `innerHTML` or `eval`; the text renderer makes no links; the only links that open a new window are source links in lessons and the Reference library, whose addresses come from the checked sources list (never from typed text) and which carry `noopener noreferrer`; the only thing kept in `localStorage` is whether the sidebar is folded; `.env*` is git-ignored; imports are validated; provider errors are logged by name only; the status address returns no key.

- `npm audit` reported 0 vulnerabilities on that date. Run it again after any dependency change.
- `tests/e2e/security.spec.ts` searches every file the browser can download for provider key names and for code that reads the tutor's settings, and fails if it finds any.
- Not done: a review by a second person, any test on Windows, and any run of the tutor against a real provider (no key has been used).

## Tutor work of 2026-12-13 (later the same day)

The side panel, the dashboard coach, the usage figures, saved conversations and the progress summary were added, with the sections above describing what they send and store. `tests/unit/tutor-route.test.ts` drives the endpoint end to end against a stand-in provider started inside the test: what the provider receives, that the key appears only in the request header to the provider, what is counted, the cap across a restart, and that a provider's error text reaches neither the learner nor the log. It shows the app's behaviour around a provider; it does not show that any real provider accepts the request, and none has been tried. `tests/e2e/tutor.spec.ts` answers `/api/tutor` from the test, because the built app keeps the real tutor off.

## Reporting

This is a personal project. Record any issue in docs/PROJECT_STATUS.md under Known limitations.
