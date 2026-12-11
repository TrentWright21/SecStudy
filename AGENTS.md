<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions (Security+ Academy)

Read `docs/PROJECT_STATUS.md` first; update it at the end of every work session.

- **Hard rules:** no public deploy, no external accounts, no paid usage without the owner's OK. Never ask for an API key in chat. Keys stay server-side (never `NEXT_PUBLIC_`, never in IndexedDB/localStorage/logs/responses). Never claim a check passed unless it was run. Do not fabricate citations. Original questions only. No Network+ content yet.
- **Content is data** in `content/`, validated by `lib/content/schemas.ts`; run `npm run validate:content` after any content change. Follow `docs/CONTENT_GUIDELINES.md`.
- **State changes** go through pure functions in `lib/state/actions.ts`, applied with `useStore().apply`. Derived numbers come from `lib/state/derived.ts`; never hardcode progress.
- **Engines** (`lib/scheduling`, `lib/srs`, `lib/mastery`, `lib/scoring`) are pure and unit-tested; keep them that way.
- **AI** lives only in `lib/ai/*` and `app/api/tutor`. It must keep failing closed in production until auth exists (see `docs/SECURITY.md`).
- **Honesty in UI:** unbuilt features use `NotBuiltYet`; no invented pass probability; no scaled-score conversion.
- **Before committing:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. E2E: `npm run test:e2e` (set `PLAYWRIGHT_CHROME_PATH` if Playwright's browser can't be installed).
- Users run Windows: keep npm scripts cross-platform (no bash-only syntax).
