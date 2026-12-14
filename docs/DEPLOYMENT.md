# Deployment

**Current decision: local use only.** Nothing is deployed, and no external account has been created. Any public deployment needs the owner's explicit approval.

## Local (supported)

```powershell
npm install
npm run dev            # http://localhost:3000, also reachable from other devices on your network
npm run dev:local      # the same, reachable from this computer only: use it when the AI tutor is configured
# or
npm run build; npm run start   # production mode, AI tutor always off
```

## Vercel (possible later, not set up)

The app is a standard Next.js app and builds without any environment variables. If it is deployed:

1. Local mode works as-is: each visitor's data stays in their own browser.
2. The AI tutor will refuse every request (it detects `VERCEL` and production builds). This is intentional.
3. Before AI can be enabled in a deployment, these must exist (Phase 6):
   - Supabase auth, with the tutor route checking the session;
   - a persistent per-user daily limit in a shared store (a Supabase table). The local limit is a file (`lib/ai/usage-store.ts`), which a serverless host does not keep between requests;
   - provider keys set as Vercel server environment variables (not `NEXT_PUBLIC_`);
   - a spending limit on the provider account.
4. Cloud sync would use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publishable by design) with row-level security on every table. Never expose a service-role key.

5. Response headers (docs/SECURITY.md, "Response headers") are sent by the app itself and need no hosting setup. Two things change in a deployment:
   - Cloud sync needs the Supabase project's address added to `connect-src` in `lib/security/headers.ts`; until then the browser will refuse to talk to it.
   - `Strict-Transport-Security` is not set by the app, because locally it is served over plain HTTP. Vercel adds it for its own domains; on any other host, add it there.

## Costs

Local use is free. Vercel Hobby and Supabase free tiers may cover a single user, but check current pricing before creating accounts. AI provider usage is billed by the provider per token.
