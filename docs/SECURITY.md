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

- Body capped at 32 KB, counted as the bytes arrive, so a missing or false `Content-Length` does not get round it. Zod schema is `.strict()` (unknown fields rejected), message ≤ 2000 chars, history ≤ 8 turns, ids restricted to `[a-z0-9.-]`.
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

## Review of 2026-12-13

A read of the app's code and a check of the built files. Fixed: the tutor's caller check, the body cap, and the response headers above. Found in order: no `dangerouslySetInnerHTML`, `innerHTML` or `eval`; the text renderer makes no links; the only links that open a new window are source links in lessons and the Reference library, whose addresses come from the checked sources list (never from typed text) and which carry `noopener noreferrer`; the only thing kept in `localStorage` is whether the sidebar is folded; `.env*` is git-ignored; imports are validated; provider errors are logged by name only; the status address returns no key.

- `npm audit` reported 0 vulnerabilities on that date. Run it again after any dependency change.
- `tests/e2e/security.spec.ts` searches every file the browser can download for provider key names and for code that reads the tutor's settings, and fails if it finds any.
- Not done: a review by a second person, any test on Windows, and any run of the tutor against a real provider (no key has been used).

## Reporting

This is a personal project. Record any issue in docs/PROJECT_STATUS.md under Known limitations.
