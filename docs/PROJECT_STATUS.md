# Project status

_Last updated: 2026-12-11._ Keep this file current: it is how work resumes in a new session.

## Summary

Phases 1-3 are done and Phase 4 (lessons) is in progress. **Domain 1 is complete**: Days 4-10 have full lessons with interactive exercises, and objectives 1.1, 1.2 and 1.3 are all "authored". Day 11 (Domain 1 review) works: a balanced cumulative quiz and a remediation set aimed at the weakest objective. **Domain 2 is complete**: Days 12-21 are written and all six objectives (2.1-2.6) are authored; Day 22 is the Domain 2 review day. **Domain 3 is complete**: Days 23-30 are written and all four objectives (3.1-3.4) are authored; Day 31 is the Domain 3 review day. That is 13 of 27 objectives, covering 59% of the exam by domain weight (16 + 24 + 19). The 50-question diagnostic (days 1-2) works. Day 3 and Days 32-60 have their plans, timing and objectives, but no lessons yet; the app says so instead of showing filler. Next: Domain 4 from Day 32.

## Verified checks (run 2026-12-11, Linux, Node 22)

| Check | Result |
|---|---|
| `npm run lint` | Clean, 0 problems |
| `npm run typecheck` | Clean |
| `npm test` | 9 files, 62 tests passed (after Day 30) |
| `npm run build` | Succeeded (Next.js 16.5.1, Turbopack), rerun after Day 30 |
| `npm run test:e2e` | 5 tests passed after Day 30 (Day 4 session, export, Day 5 control grid, Day 19 log hunt and Day 13 CVSS builder, and new: Day 29 DR budget lab, Day 30 metrics calculator and Day 28 data transformer), using the system Chrome via `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome` (Playwright's own browser download was blocked by this environment's network) |
| `npm run validate:content` | 0 errors; 27 objectives, 118 sub-topic groups, 60 days, 25 lessons, 350 questions (300 practice/lesson-check, 50 diagnostic), 375 flashcards (after Day 30). Warnings list the lessons not written yet |

Not yet run on Windows. The commands are cross-platform (no shell-specific scripts).

## What works

- **Onboarding**: name, start and exam dates, minutes per day, study weekdays, experience level, schedule preview, plain explanations of AI and cloud sync (no key entry anywhere).
- **Dashboard** from real data: days to exam, current day, hours, streak, today's plan, domain mastery, due cards, milestones, recent activity.
- **Scheduling**: 60-day template mapped onto your study days; missed days roll forward; the exam date never moves automatically; overload warnings suggest a later date.
- **Today's session**: timed blocks (review, learn, practice, check, reflect), pause/resume, active-time tracking, autosave every 15 s and on page hide, resume after reload, completion that updates the schedule and saves the reflection as a note.
- **Day 4 lesson** (status "authored"): overview, foundation, technical sections with deep dives, two interactive diagrams (CIA classifier, AAA flow), real-world scenario (fictional company), exam focus, confusions, terminology, memory aids, 6 knowledge checks, summary, verified sources.
- **Diagnostic**: 50 original questions across all 27 objectives (8 multiple-response, 7 with exhibits), exam mode, weighted lightly in mastery.
- **Flashcards**: FSRS scheduling (ts-fsrs), keyboard shortcuts, due/difficult/bookmarked queues, browse and add.
- **Question bank**: filters (domain, objective, difficulty, unanswered, missed), feedback or no-feedback mode, partial credit for multiple response. 300 practice/lesson-check questions exist so far (domains 1 to 3).
- **Objectives page**: coverage matrix with content counts and mastery with reasons.
- **Weak areas, readiness, analytics**: computed from your answers and reviews only. Readiness shows benchmark checks, never a pass probability or scaled score.
- **Notes**: create, edit, delete, tags, search, Markdown preview and export.
- **Settings**: edit plan and theme, AI status, export/import JSON with validation and migration, reset with typed confirmation.
- **Acronyms and reference**: built from authored content, labeled as partial.
- **AI tutor (optional)**: Anthropic, OpenAI and OpenAI-compatible adapters, streaming, modes, grounding in verified content, strict request validation, daily limit, refusal in exam mode. Fails closed in production and on Vercel. Never tested against a live provider (no key was used in this build).
- **Day 5 lesson** (status "authored"): control categories and types as worded in SY0-801, defense in depth, least privilege (SP 800-53 AC-6), Zero Trust principles (SP 800-207), interactive 12-control category/type grid, 12 questions, 15 flashcards.
- **Day 6** change management (1.2): approval, impact analysis, backout, maintenance windows, technical implications; ordering exercise.
- **Day 7** encryption (1.3): symmetric/asymmetric, key exchange, at-rest levels, key management; live in-browser AES-GCM and RSA-OAEP demo (WebCrypto).
- **Day 8** hashing and signatures (1.3): SHA avalanche demo, salting and key stretching, ECDSA sign/verify demo.
- **Day 9** PKI and certificates (1.3): CAs, chains, CRL/OCSP, CSR, wildcard/SAN, self-signed; six chain-diagnosis scenarios.
- **Day 10** TLS 1.3 handshake, crypto tools (TPM, HSM, KMS, secure enclave) and obfuscation (steganography, tokenization, masking); handshake stepper and sorter. The tools/obfuscation term lists are marked inferred from SY0-701.
- Each of Days 6-10 has 12 questions and 15 flashcards, all citing sources read for this build (NIST FIPS 197, 180-4, 186-5, SP 800-57, SP 800-63B-4, RFC 8446, 5280, 6960; see SOURCES.md).
- **Day 12** threat actors, motivations, attributes (2.2); actor/motive profiler.
- **Day 13** threat intelligence, CVE, CVSS, KEV-based prioritization (2.1); CVSS v3.1 builder computed from the FIRST equations (`lib/cvss/cvss31.ts`, unit-tested against known vectors).
- **Day 14** APT, message, image and attachment vectors (2.3.a-d); fictional inbox triage lab.
- **Day 15** browser, network, remote access, endpoint/LOTL, supply chain and USB vectors (2.3.e-j); attack-surface map.
- **Day 16** human, IoT, OT, physical and signal vectors (2.3.k-o); facility walk.
- **Day 17** system, code, platform and configuration vulnerabilities (2.4.a/b/c/f); CI pipeline review lab.
- **Day 18** identity sprawl, wireless/mobile surfaces (2.4.d/e) and AI threats (2.6); AI incident classifier.
- **Day 19** malware and indicators of compromise (2.5.a/e); synthetic endpoint log hunt.
- **Day 20** physical, network and social engineering attacks (2.5.b/c/d); simulated packet capture lab.
- **Day 21** application and credential attacks (2.5.f/g); authentication failure lab.
- The three log/config labs share a reusable `LineFlagger` in `components/diagrams/kit.tsx`.
- **Day 23** cloud service and deployment models, shared responsibility, serverless, multicloud, IaC (3.1.a); shared responsibility slider.
- **Day 24** on-premises, air-gapped, OT, microservices, logical and physical segmentation, technical and business considerations (3.1.b-d); architecture picker for three fictional businesses.
- **Day 25** security zones, device placement, attack surface, diversity, failure modes (3.2.a); segmentation lab (assign assets to zones, place IPS/IDS/proxies, choose fail open or closed).
- **Day 26** Zero Trust architecture, VPN and tunneling, out-of-band management, file transfer, SSE (3.2.b-c); Zero Trust decision simulator.
- **Day 27** gMSAs, least privilege accounts, privilege creep (3.2.d) and data types, states and classifications (3.3.a-b); data labeler with a privilege-creep cleanup.
- **Day 28** masking, tokenization, hashing, encryption, de-identification, data roles, life cycle and compliance categories (3.3.c-f); data transformer that runs SHA-256 and AES-GCM in the browser on one fictional record.
- **Day 29** hot, warm and cold sites, platform diversity, load balancing, clustering, autoscaling, power and storage redundancy (3.4.a-b); DR strategy lab with a budget (costs are labeled illustrative).
- **Day 30** backup scope, retention, immutability, recovery testing, BC/DR, capacity planning, RTO, RPO, MTTR, MTBF (3.4.c-d); RPO/RTO timeline and an MTBF/MTTR/availability calculator (`lib/resilience/metrics.ts`, unit-tested).
- Each of Days 23-30 has 12 questions and 15 flashcards. New sources read for Domain 3 are in SOURCES.md, each with a note on exactly which parts were read (several long NIST PDFs were only partly readable, and the notes say so).
- **Review days** (11, and later domain reviews): the check block is a 12-question cumulative quiz split evenly across the review objectives, missed questions first; the remediation block serves 8 questions from the objective with the lowest mastery score (no evidence counts as weakest). Selection is frozen when the block opens.

## Not built yet (shown honestly in the app)

- Lessons for Domains 4 and 5 (Days 32-55, about 21 lessons) and Day 3, with their questions/flashcards. The flashcard target (300-400) is met at 375; practice questions stand at 300 of the 500+ target.
- Labs (30+), PBQs (40+), mock exams (5+ from a reserved pool). Session blocks of these kinds show "not built yet" with a manual "Mark block done".
- Supabase cloud sync and auth; persistent rate limiting; AI usage dashboard.
- Custom flashcards and cards from missed questions.

## Known limitations

- Sub-topic terms in `content/objectives/sy0-801.ts` were extracted from the official PDF with an automated reader; titles and weights were checked by hand. Spot-check terms against the PDF.
- The Day 10 tools list (TPM, HSM, etc.) is inferred from SY0-701 wording (see RESEARCH.md).
- Commercial data classification labels (sensitive, confidential, restricted, critical) have no single official definition; Day 27 teaches typical meanings and says organizations define their own. Only the government levels are tied to a source (EO 13526).
- The SSE component list on Day 26 (secure web gateway, CASB, ZTNA) is common industry usage, not taken from a standard; the lesson says SSE is a product category.
- Day 29's lab costs and recovery times are illustrative teaching numbers, labeled as such in the app.
- In-memory AI rate limiting is only correct for a single local dev server.

## Next steps (in order)

1. Code is on GitHub at TrentWright21/SecStudy (`main`).
2. Run the app on Windows and confirm `npm install`, `npm run dev` and `npm test`.
3. Phase 4: write lessons in curriculum order, continuing with Domain 4 (Day 32, `les-4-1-hardening-deception`). Day 3 (networking refresher) needs a schema change first: lessons and questions currently require an exam objective, and the refresher maps to none, each with 10+ questions and 10+ flashcards, validated by `npm run validate:content`.
4. Phase 5: mock exam engine and reserved pool, then PBQ engine.
5. Phase 6/7: Supabase auth and sync before any deployment with AI.

## Git log

- `1b335d0` Research docs, SY0-801 blueprint, 60-day curriculum, content schemas, engines
- `da43718` App shell, Day 4 vertical slice, diagnostic, all pages, AI tutor endpoint (fail-closed)
- `80384e3` Unit and e2e tests, env template, README, docs
- `b75d613` Day 5 lesson: controls, defense in depth, least privilege, Zero Trust; control grid
- `2d15644` Day 6 change management + reusable exercise kit
- `0772fa3` Day 7 encryption · `2f37663` Day 8 hashing and signatures · `d8d0e3a` Day 9 PKI
- `606ec3f` Day 10 TLS, crypto tools, obfuscation
- `13c6755` Review days: cumulative quiz and remediation sets
- `d75abcc` Day 12 · `61d8589` Day 13 · `1345765` Day 14 · `03bb41f` Day 15 · `a014475` Day 16
- `c06d5c9` Day 17 · `513f4ac` Day 18 · `775e908` Day 19 · `6de8d36` Day 20 · `7377201` Day 21
- `17b3fa2` Domain 2 complete: e2e test and status
- `8c51acb` Day 23 · `99f41f2` Day 24 · `b772568` Day 25 · `5023166` Day 26
- `71fd78d` Day 27 · `632295a` Day 28 · `11f8b09` Day 29 · `0e76ded` Day 30
