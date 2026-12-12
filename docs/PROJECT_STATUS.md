# Project status

_Last updated: 2026-12-11._ Keep this file current: it is how work resumes in a new session.

## Summary

Phases 1-3 are done and Phase 4 (lessons) is in progress. **Domain 1 is complete**: Days 4-10 have full lessons with interactive exercises, and objectives 1.1, 1.2 and 1.3 are all "authored". Day 11 (Domain 1 review) works: a balanced cumulative quiz and a remediation set aimed at the weakest objective. **Domain 2 is complete**: Days 12-21 are written and all six objectives (2.1-2.6) are authored; Day 22 is the Domain 2 review day. **Domain 3 is complete**: Days 23-30 are written and all four objectives (3.1-3.4) are authored; Day 31 is the Domain 3 review day. That is 13 of 27 objectives, covering 59% of the exam by domain weight (16 + 24 + 19). The 50-question diagnostic (days 1-2) works. **Domain 4 is complete**: Days 32-43 are written and all eight objectives (4.1-4.8) are authored; Day 44 is the Domain 4 review day. That is 21 of 27 objectives, covering 86% of the exam by domain weight (16 + 24 + 19 + 27). **Domain 5 is in progress**: Day 45 (5.1, governance documents), Day 46 (5.2, risk management), Day 47 (5.3, third-party risk) and Day 48 (5.4, compliance and privacy) are written, which makes 25 of 27 objectives. Day 3 and Days 49-50 (two more Domain 5 lessons) have their plans, timing and objectives, but no lessons yet; the app says so instead of showing filler. Next: Day 49 (`les-5-5-audits-pentests`).

## Verified checks (run 2026-12-11, Linux, Node 22)

| Check | Result |
|---|---|
| `npm run lint` | Clean, 0 problems |
| `npm run typecheck` | Clean |
| `npm test` | 26 files, 212 tests passed (after Day 48) |
| `npm run build` | Succeeded (Next.js 16.5.1, Turbopack), rerun after Day 48 |
| `npm run test:e2e` | 18 tests. 14 passed in a full run after Day 43; the Day 45 test (governance sorters and document register review), the Day 46 test (risk arithmetic and register treatment lab), the Day 47 test (request and agreement sorters and vendor registry review) and the Day 48 test (privacy request triage and compliance sorters) were added since and each passed when run on its own, and the full suite has not been rerun since Day 43, although the shared Sorter in `components/diagrams/kit.tsx` gained an optional facts list on Day 48, so a full run is due before the Domain 5 milestone (Domain 4: Day 35 scan review lab with shuffled answer choices, Day 36 priority lab, Day 37 SIEM rule tuning, Day 38 federation flow explorer and account review, Day 39 role permissions lab and password policy report, Day 40 automation guardrails and release workflow review, Day 41 incident life cycle walkthrough and custody log, Day 42 ransomware decision lab and post-incident report review, Day 43 five-log investigation timeline; earlier: Day 4 session, export, Day 5 control grid, Day 19 log hunt and Day 13 CVSS builder, Day 29 DR budget lab, Day 30 metrics calculator and Day 28 data transformer), using the system Chrome via `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome` (Playwright's own browser download was blocked by this environment's network) |
| `npm run validate:content` | 0 errors; 27 objectives, 118 sub-topic groups, 60 days, 41 lessons, 542 questions (492 practice/lesson-check, 50 diagnostic), 615 flashcards (after Day 48). Warnings list the lessons not written yet |

Not yet run on Windows. The commands are cross-platform (no shell-specific scripts).

## What works

- **Onboarding**: name, start and exam dates, minutes per day, study weekdays, experience level, schedule preview, plain explanations of AI and cloud sync (no key entry anywhere).
- **Dashboard** from real data: days to exam, current day, hours, streak, today's plan, domain mastery, due cards, milestones, recent activity.
- **Scheduling**: 60-day template mapped onto your study days; missed days roll forward; the exam date never moves automatically; overload warnings suggest a later date.
- **Today's session**: timed blocks (review, learn, practice, check, reflect), pause/resume, active-time tracking, autosave every 15 s and on page hide, resume after reload, completion that updates the schedule and saves the reflection as a note.
- **Day 4 lesson** (status "authored"): overview, foundation, technical sections with deep dives, two interactive diagrams (CIA classifier, AAA flow), real-world scenario (fictional company), exam focus, confusions, terminology, memory aids, 6 knowledge checks, summary, verified sources.
- **Diagnostic**: 50 original questions across all 27 objectives (8 multiple-response, 7 with exhibits), exam mode, weighted lightly in mastery.
- **Flashcards**: FSRS scheduling (ts-fsrs), keyboard shortcuts, due/difficult/bookmarked queues, browse and add.
- **Question bank**: filters (domain, objective, difficulty, unanswered, missed), feedback or no-feedback mode, partial credit for multiple response. 372 practice/lesson-check questions exist so far (domains 1 to 3 and Days 32-37 of domain 4). Answer choices are shown in a shuffled order that changes on each new attempt (`lib/scoring/choice-order.ts`); the content files usually list the correct choice first, so nothing may render choices in file order.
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
- **Day 32** hardening, access controls, segmentation, sandboxing, monitoring and deception tools (4.1.a-b); server baseline review lab and a deception sorter.
- **Day 33** endpoint and network defenses (4.1.c-d); firewall rules lab on a first-match engine (`lib/firewall/evaluate.ts`, unit-tested).
- **Day 34** DLP and content filtering, application and repository security, SPF, DKIM, DMARC and BIMI (4.1.e-f); email authentication tracer (`lib/email/auth.ts`, unit-tested; simplifications are listed in the file header).
- **Day 35** asset management life cycle (4.2.a) and vulnerability identification: scanning, IPAM, CSPM, source code review (4.3.a); scan review lab that reconciles a scan with the inventory (`lib/vuln/reconcile.ts`, unit-tested) and triages seven findings.
- **Day 36** severity assessment (CVSS, KEV, EPSS, SSVC), penetration test report review, remediation and risk responses, verification, internal reporting, bug bounties and responsible disclosure (4.3.b-c); a lab that prioritizes ten findings against a points model (`lib/vuln/prioritize.ts`, unit-tested) and a reporting sorter.
- **Day 37** monitoring activities, SIEM, agents, benchmarks, syslog, SNMP, NetFlow, SCAP, port mirroring and dashboards (4.4.a-c); a SIEM lab that tunes a failed sign-in rule on synthetic events (`lib/siem/failed-logins.ts`, unit-tested), asks which alert to investigate first and matches tools to questions.
- **Day 38** account lifecycle (identity proofing, provisioning, permission assignment, deprovisioning), account types, federation and SSO with SAML, OAuth and LDAP (4.5.a-b); a flow explorer that steps through SAML, OAuth 2.0 and OpenID Connect sign-ins, two sorting exercises, and an account review whose findings come from `lib/iam/account-review.ts` (unit-tested).
- **Day 39** multifactor authentication, the six access control models, access management and password concepts (4.5.c-f); a lab that configures role permissions and reruns eight access tests with separation of duties and least privilege checks (`lib/iam/rbac.ts`, unit-tested), two sorting exercises, and a password policy report audited against SP 800-63B-4 (`lib/iam/password-policy.ts`, unit-tested).
- **Day 40** automation use cases, considerations, AI in security operations, CI/CD, automation workflows and integrations (4.6.a-d); a lab that runs a nightly account automation against a normal and a truncated HR export and lets the learner choose guardrails (`lib/automation/reconcile.ts`, unit-tested), a release workflow review with eight insecure steps, and two sorting exercises.
- **Day 41** incident response preparation, identification and investigation (4.7.a-b); a walkthrough of one incident mapped to both the classic phases and the CSF 2.0 functions, a preparation-activity sorter, an order of volatility sequencer, and a chain of custody log whose broken entries are found by `lib/ir/custody.ts` (unit-tested).
- **Day 42** incident response containment, negotiation, eradication, recovery, notification and post-incident activity (4.7.c-d); a ransomware decision lab in which six decisions (first move, evidence, the ransom demand, recovery, notification, review) are played out by `lib/ir/ransomware-response.ts` (unit-tested, all 324 combinations checked), a response-stage sorter, a notification-audience sorter, and a draft post-incident report with seven weak lines to find.
- **Day 43** investigation data, artifacts and sources (4.8, all four parts); a question-to-source sorter, an investigation in which five log excerpts in different formats and time zones are parsed, normalized, merged and correlated by `lib/investigation/timeline.ts` (unit-tested), showing that the timeline is wrong and a correlation rule misfires until every source is converted to UTC, then a flagging exercise and a conclusion to choose; an evidence-technique sorter (hashing, memory dump, bit-level copy, snapshot) and a stakeholder sorter (HR, accounts, legal).
- **Day 45** governance documents (5.1, all three parts); a sorter for policy, standard, procedure and guideline wording, a sorter matching eight situations to the named policies, a sorter for benchmarks, advisories, implementation guides, reference architectures, RFCs, runbooks and the continuity and recovery plans, and a document register review in which `lib/governance/library.ts` (unit-tested) finds seven document-control problems among twelve documents: a policy approved too low, an overdue review, a standard worded as optional, a standard supporting no policy, a document with no owner, a guideline worded as mandatory and a compulsory procedure resting on a guideline.
- **Day 46** risk management (5.2, all three parts); a lab in which SLE, ARO and ALE are worked out for three problems (wrong fields are marked, and the working is shown on request), then a four-line risk register where a treatment is chosen for each risk and `lib/risk/exposure.ts` (unit-tested) compares accept, mitigate, transfer and avoid against a stated risk appetite: a rare flood that must be insured because of its single loss, a minor risk worth accepting, laptop losses where a cheap control pays for itself, and a contract breach that only avoidance cures; a treatment sorter and a risk-term sorter.
- **Day 47** third-party risk (5.3, all four parts); a sorter for RFI, RFQ, RFP and EOI, a sorter matching nine vendor situations to SLA, SLO, MOU, MOA, NDA, MSA and SOW, a sequencing exercise for the vendor life cycle from market research to offboarding, and a vendor registry review in which `lib/vendors/registry.ts` (unit-tested) finds seven of eleven vendors breaking a third-party policy: an overdue assessment, an expired attestation, a missing right-to-audit clause, a repeatedly missed service level, confidential data held abroad, a critical vendor never assessed, and a vendor with neither attestation nor audit rights.
- **Day 48** compliance and privacy (5.4, all four parts); a privacy request triage exercise in which `lib/privacy/triage.ts` (unit-tested) decides, for eight requests to a fictional retailer, whether to confirm identity, pass the request to the controller, erase, correct, restrict, stop a use of the data, or keep what a law or a legal hold requires and explain, with each reply date computed from the day the request arrived; then a sorter for the six consequences of non-compliance and a sorter for eight compliance terms (opt-in, opt-out, legal hold, legal order, retention requirement, attestation, acknowledgement, AML/CTF). The shared Sorter can now show a short list of facts under each item.
- Each of Days 32-37 has 12 questions and 15 flashcards, with sources and what was read of each in SOURCES.md.
- **Saving**: the IndexedDB adapter issues its writes in one tick and commits at once, so a study day finished just before the tab reloads or closes is kept. The Day 4 end-to-end test reloads immediately after finishing and checks this.
- **Review days** (11, and later domain reviews): the check block is a 12-question cumulative quiz split evenly across the review objectives, missed questions first; the remediation block serves 8 questions from the objective with the lowest mastery score (no evidence counts as weakest). Selection is frozen when the block opens.

## Not built yet (shown honestly in the app)

- Lessons for the rest of Domain 5 (Days 49-50, two lessons) and Day 3, with their questions/flashcards. The flashcard target (300-400) is passed at 615; practice questions stand at 492 of the 500+ target, which the next Domain 5 lesson will pass.
- Labs (30+), PBQs (40+), mock exams (5+ from a reserved pool). Session blocks of these kinds show "not built yet" with a manual "Mark block done".
- Supabase cloud sync and auth; persistent rate limiting; AI usage dashboard.
- Custom flashcards and cards from missed questions.

## Known limitations

- Sub-topic terms in `content/objectives/sy0-801.ts` were extracted from the official PDF with an automated reader; titles and weights were checked by hand. Spot-check terms against the PDF.
- The Day 10 tools list (TPM, HSM, etc.) is inferred from SY0-701 wording (see RESEARCH.md).
- Commercial data classification labels (sensitive, confidential, restricted, critical) have no single official definition; Day 27 teaches typical meanings and says organizations define their own. Only the government levels are tied to a source (EO 13526).
- The SSE component list on Day 26 (secure web gateway, CASB, ZTNA) is common industry usage, not taken from a standard; the lesson says SSE is a product category.
- Day 29's lab costs and recovery times are illustrative teaching numbers, labeled as such in the app.
- Day 35 teaches credentialed vs non-credentialed scans, SAST/DAST and the certificate of destruction as general exam knowledge; the sources read (SP 800-115, SP 800-218) cover the ideas but not those exact terms, and SOURCES.md says so. The IPAM description comes from one vendor's documentation.
- Day 36's prioritization points model is a teaching aid invented for the lab, and the app says so; it is not CVSS, SSVC or any standard. What makes a good penetration test report is taught as general knowledge: the reporting sections of SP 800-115 could not be read.
- Day 37: port mirroring, dashboards, network management systems and orchestration are taught as general knowledge without a source read for them; NetFlow is described through the IPFIX standard (RFC 7011), since NetFlow itself is a vendor protocol.
- Day 38: permission inheritance, explicit deny, permission creep, the handling advice for each account type and the leaver sequence (disable, then delete) are taught as general knowledge without a source read for them. OpenID Connect is taught although the objective list names only SAML, LDAP and OAuth, and the lesson says so. SP 800-53 AC-2(3) was read on a third-party mirror (csf.tools), not on nist.gov. The 90-day inactivity limit and 30-day emergency-use window in the account review are example policy values chosen for the exercise.
- Day 39: rule-based, time-based and just-in-time access, technical versus administrative policies, password history and minimum age, password managers' risks, compromised credential monitoring beyond the blocklist check, account auditing and policy reports are taught as general knowledge without a source read for them (the CISA Zero Trust Maturity Model PDF could not be fetched; the NIST glossary entry for 'rule-based security policy' was read but not used, because it does not match how the exam uses the term). SP 800-63B-4 Appendix B on syncable authenticators was not read; synced versus device-bound passkeys come from the FIDO Alliance page. HOTP is described only through what RFC 6238 says about it.
- Day 40: the seven considerations (guardrails, logic, process engineering, complexity, financial, process risks, deployment), the five use cases, the four AI capabilities and six outcomes are explained as general knowledge; the objectives name them but no source read defines them. The agentic AI guidance is cited from CISA's bulletin about it; the full document could not be fetched. SP 800-204D was read as an abstract only.
- Day 41: internal and external advisories, simulations (beyond NIST's functional exercise definition), the distinction between training and testing, and legal holds are explained as general knowledge. SP 800-61 Rev. 3, SP 800-86 and the CISA playbooks were each read as a summary of the first 100,000 characters, so their appendices and later sections were not seen.
- Day 42: the outcome counts in the decision lab (4 and 19 machines, a second attack two weeks later) describe one invented scenario and are not statistics. What negotiation aims at (gaining time, testing claims, reducing the demand), the use of specialist negotiators, cyber insurance notice terms, the content of customer notices and of an after-action report, and the 'keep asking why' habit are explained as general knowledge; the NCSC page read does not mention negotiators. GDPR Article 33 and the SEC fact sheet were read as summaries, not verbatim. The CIRCIA status comes from one law firm article (24 November 2026) and was not checked against the Federal Register; the lesson says to check it. The full CISA #StopRansomware guide PDF was not read, only its web page and the response checklist page.
- Day 43: the objective lists the stakeholder 'Accounts' without defining it; the lesson reads it as the accounts (finance) department, says so, and gives the alternative reading. Trace data, the device, endpoint, network and communication log types, surveillance footage, automated reports, security tool consoles and what a snapshot captures on different platforms are explained as general knowledge. No source was read for memory dumps beyond RFC 3227's order of volatility, because section 5 of SP 800-86 could not be retrieved (the stored text ends in section 4.2.1). The lab's log formats, field names and thresholds are invented, and its correlation rules are a teaching model, not a detection product.
- The AI tutor is given answer choices by text, not letter, because choices are shuffled on screen. This has not been tested against a live provider.
- In-memory AI rate limiting is only correct for a single local dev server.
- Day 45: SP 800-12 Rev. 1 chapter 5 was read as summaries of the web page, so the quoted sentences on standards, guidelines and procedures are as returned by the reader. Reference architecture, the runbook and playbook distinction, SOPs, physical security standards, the clean desk policy, what a privacy or BYOD policy contains, and the document-control rules used in the register exercise (a named owner, executive approval for policy, review within twelve months, each standard and procedure supporting a policy) are general practice, not taken from a cited source. The register rule that a compulsory procedure may not rest on a guideline is a teaching simplification; SP 800-12 says procedures implement policies, standards and guidelines.
- Day 46: no NIST document read defines SLE, ARO, ALE or exposure factor (the terms were not found in the parts of IR 8286 and IR 8286A that could be read), so the formulas are cited to an open textbook and, for the exposure factor and a worked example, to two Wikipedia articles that Wikipedia itself flags as thinly referenced. The formulas are the conventional ones. The five-by-five matrix, its score bands, stakeholder involvement, management oversight and the point that legal duties cannot be accepted or insured away are general practice, not taken from a cited source. NIST's Table 2 of response types was read as a paraphrase. The lab's company, figures and appetite are invented, and its model (the best option is the cheapest one inside the appetite) is a teaching simplification.
- Day 47: CompTIA lists the 5.3 'limitations' (staffing, resource availability, environment, legal and regulatory factors, geography/jurisdiction, financial/ROI, vendor lock-in, assurance mechanisms) without defining them; the lesson says so and gives their ordinary meanings, and how the official document groups these items was not rechecked. Conflict of interest, right to audit, vendor registries, vendor assessments, service-level monitoring, vendor penetration testing and lock-in are general practice, not taken from a cited source. The procurement definitions come from a US federal page (RFI, RFQ, RFP), an Australian state construction toolkit (EOI) and two US universities' contract guides (MSA, SOW), so usage elsewhere may differ. SOC 2 was read only in a vendor-written blog post hosted by the Cloud Security Alliance, not in AICPA material. The exercise's vendors, policy thresholds and availability figures are invented.
- Day 48: CompTIA does not define 'processing prevention', 'ownership' or 'sanctions'. The lesson reads the first as the GDPR's right to object and says so, gives 'ownership' its privacy sense (the person keeps rights over data about them), and teaches both senses of 'sanctions'; how the exam uses these three terms was not confirmed. The privacy rules come from the GDPR (Articles 4, 7, 12, 16-19, 21, 28 and 83, read partly as a reader's paraphrase of the text) and a California Attorney General FAQ; other privacy laws differ. What AML/CTF rules require of firms, the content of anti-bribery training, the definitions of attestation and acknowledgement, loss of license, compliance monitoring, how to handle a legal order, and the rule that a legal hold overrides retention schedules and deletion requests are general knowledge, not taken from a cited source. The sources for anti-bribery law, subpoenas and litigation holds are United States ones (a Department of Justice page, a law school reference and one university's procedure). The triage engine is a teaching model of a few GDPR rules, not legal advice; its eight requests, the company and the seven-year tax period are invented.

## Next steps (in order)

1. Code is on GitHub at TrentWright21/SecStudy (`main`).
2. Run the app on Windows and confirm `npm install`, `npm run dev` and `npm test`.
3. Phase 4: write lessons in curriculum order, continuing with Domain 5 (Day 49, `les-5-5-audits-pentests`, then Day 50). Day 3 (networking refresher) needs a schema change first: lessons and questions currently require an exam objective, and the refresher maps to none, each with 10+ questions and 10+ flashcards, validated by `npm run validate:content`.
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
- `1e0deb8` Domain 3 complete: e2e test and status
- `c7d982e` Day 32 · `8aeb9db` Day 33 · `4456d43` Day 34
- `7c32daf` Shuffled answer choices and durable final save · `c72bf2e` Day 35
- `a1bcfed` Day 36
- `897dde3` Day 37
- `4e0934d` Day 38
- `4af9f4a` Day 39
- `1f1574a` Day 40
- `8926a40` Day 41
- `7953d9b` Day 42
- `140c4f1` Day 43, Domain 4 complete
- `5531005` Day 45
- `eeb2693` Day 46
- `5bc04a6` Day 47 lesson: third-party risk (5.3)
- Day 48 (see `git log` for the hash)
