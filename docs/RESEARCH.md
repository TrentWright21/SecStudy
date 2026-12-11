# Research: CompTIA Security+ for a 60-day plan

Research date: 2026-12-11. Every factual claim below is tagged with the source ID from [SOURCES.md](SOURCES.md). Claims tagged **[judgment]** are instructional design decisions or experience-based opinions, not sourced facts.

## 1. Which exam version to take

| Fact | Value | Source |
|---|---|---|
| Latest version | Security+ V8, exam code **SY0-801** | `comptia-secplus-v8` |
| V8 launch date | November 17, 2026 | `comptia-secplus-v8` |
| V8 expected retirement | "Estimated 3 years after launch" | `comptia-secplus-v8` |
| Previous version | Security+ V7, SY0-701 | `comptia-secplus-v7` |
| V7 retirement | English: June 11, 2027. Japanese, Portuguese, Spanish and Thai: August 13, 2027 | `comptia-secplus-v7` |

**Decision: target SY0-801 (V8).** A study start in mid-December 2026 puts the exam around mid-February 2027. Both versions are available then. V8 is the current blueprint, and if the exam date slips past June 11, 2027, V7 is no longer an option. V7 has more mature third-party study material, which is the one argument for it, but it would not change what this app teaches, since every lesson here is original. This matches Trent's stated expectation.

## 2. Exam format and scoring

| Item | V8 (SY0-801) | Source |
|---|---|---|
| Questions | Maximum of 90; a mix of multiple-choice and performance-based | `comptia-secplus-v8` |
| Time | 90 minutes | `comptia-secplus-v8` |
| Passing score | 750 on a scale of 100-900 | `comptia-secplus-v8` |
| Recommended experience | Security administrator with two years of hands-on experience | `comptia-secplus-v8` |
| Language | English (at launch) | `comptia-secplus-v8` |

**Scaled scoring.** CompTIA reports a scaled score; it does not publish how raw performance maps to the scale, and its PBQ page says scoring is confidential (`comptia-pbq`). The app therefore **never converts a practice percentage into a predicted scaled score**. Readiness is expressed through conservative benchmarks instead (section 7).

**Multiple-choice formats.** The exam page says only "multiple-choice." We include single-answer and multiple-response ("choose TWO") items. Multiple-response is common in CompTIA exams **[judgment, widely reported but not confirmed on the official V8 page]**.

**Performance-based questions.** CompTIA describes two kinds (`comptia-pbq`):
- *Simulations* that "provide a technology environment, such as a firewall, network diagram or operating system."
- *Virtual environments* that "use virtual machines or systems that run specific operating systems and software."

The same page states "Some performance-based questions may offer partial credit while others may not," and that when a problem has several valid methods, "you will receive a valid score if the right solution to the problem is achieved." It gives no count of PBQs per exam and says their number is "anticipated to increase over time." Our PBQ engine therefore supports partial credit, accepts any valid end state where a task has several solutions, and makes no claim about how many PBQs appear.

## 3. Domains and weights (V8 vs V7)

| Domain | V8 SY0-801 | V7 SY0-701 |
|---|---|---|
| 1 General Security Concepts | 16% | 12% |
| 2 Threats, Vulnerabilities, and **Attacks** (V7: "...and Mitigations") | 24% | 22% |
| 3 Security Architecture | 19% | 18% |
| 4 Security Operations | 27% | 28% |
| 5 Security Program Management and Oversight | 14% | 20% |

Sources: `comptia-secplus-v8`, `comptia-secplus-v7`.

**Notable V8 changes** that we could confirm from official documents:
- New objective **2.6** "Summarize threats and vulnerabilities associated with artificial intelligence (AI) usage" (prompt injection, poisoning, jailbreaking, hallucinations and more) (`comptia-secplus-v8-objectives`).
- **AI also appears in operations** under 4.6 (agentic AI, chatbots, predictive analysis, AI-augmented baselines) and as an attack surface under 2.4 ("Large language models") (`comptia-secplus-v8-objectives`).
- Domain 2 was renamed from "Mitigations" to "Attacks", and mitigating controls now sit in **4.1** "apply mitigating controls, techniques, and solutions" (`comptia-secplus-v8-objectives`; the "moved" framing is also reported by a third-party prep site we read but do not rely on).
- Domain 5 dropped from 20% to 14%, while Domain 1 rose from 12% to 16%.

**Limitation:** we did not read the full V7 objectives document, so we cannot list every objective-level difference. The curriculum is built from the V8 document only, so this does not affect coverage.

## 4. Official objectives

The full V8 outline (27 objectives across 5 domains, with every listed sub-topic term) is in [EXAM_OBJECTIVES.md](EXAM_OBJECTIVES.md), generated from `content/objectives/sy0-801.ts`.

**How it was obtained, and its limitation.** The official objectives PDF (document version 2.0) is linked from CompTIA's V8 page. Our build environment's network policy blocked a direct download of the PDF host, so the outline was read through an automated page reader, one objective group at a time, and transcribed into the content module. Objective numbers and titles were also cross-checked against a second reading. Sub-topic terms should be **spot-checked against the PDF** by a human; the app shows this caveat on the Exam Objectives page. Possible gaps flagged for that check:
- Objective 4.2 came back with only the asset management life cycle stages. A second, targeted reading confirmed that no other headings are listed under 4.2.
- Objective 1.3 lists "Tools" and "Obfuscation" without sub-terms in our reading. Our day-10 lesson plan names TPM, HSM, key management systems, secure enclaves, steganography, tokenization and data masking as the likely content. **That list is an inference from the V7 objectives, not from the V8 document**, and must be confirmed before the lesson is marked validated.

## 5. Networking prerequisites

Security+ objectives assume comfort with: the OSI and TCP/IP models; IP addressing and subnets; common ports and protocols (for example 22 SSH, 53 DNS, 443 HTTPS, 389/636 LDAP/LDAPS, 3389 RDP); switching, VLANs, routing; and how DNS, DHCP and TLS work **[judgment, based on the many objective terms that presuppose them, such as port mirroring, 802.1X, NetFlow, DNS cache poisoning and protocol downgrade]**. Day 3 is a networking refresher, and port/protocol flashcards run throughout. This also lays groundwork for Network+ later.

## 6. Learning-science basis for the study design

| Method | How the app uses it | Source |
|---|---|---|
| Practice testing (retrieval practice) | Knowledge checks inside each lesson, daily scenario checks, active-recall flashcards, tutor "Quiz Me" mode | `dunlosky-2013` rates practice testing **high utility** |
| Distributed practice (spacing) | FSRS flashcard scheduling; every curriculum day carries interleaved review of earlier objectives; review is not saved for the last week | `dunlosky-2013` rates distributed practice **high utility**; `ts-fsrs` |
| Interleaved practice | Review blocks and cumulative quizzes mix objectives and domains | `dunlosky-2013` rates interleaving **moderate utility** |
| Elaborative interrogation and self-explanation | "Why is each distractor wrong?" explanations, Socratic tutor mode, end-of-session reflection | `dunlosky-2013` rates both **moderate utility** |
| What we avoid leaning on | Rereading, highlighting and summarization as primary methods | `dunlosky-2013` rates these **low utility** |
| Adaptive learning and mastery-based progression | Per-objective mastery with evidence thresholds; weak objectives get extra review; diagnostic shortens instruction but never removes objectives | **[judgment]** documented heuristics, see ARCHITECTURE.md |
| Deliberate practice | PBQs and labs target the specific skills (log reading, rule ordering, control placement) with immediate, specific feedback | **[judgment]** |

**FSRS.** Flashcards use the Free Spaced Repetition Scheduler through the `ts-fsrs` library (`ts-fsrs`), with a 90% target retention. FSRS models each card's stability and difficulty and schedules the next review for when recall probability is predicted to fall to the target.

## 7. Readiness benchmarks (not official criteria)

CompTIA publishes no readiness criteria beyond the 750 passing score. The app uses conservative **preparation benchmarks** **[judgment]**:
- Every objective studied, with a mastery estimate backed by enough evidence.
- At least 85% on two or more recent, independent full-length mock exams.
- No domain consistently below 80%.
- Strong PBQ performance.
- Good flashcard retention on essential concepts.
- Success on previously unseen questions, not just repeated ones.

The app states clearly that these are not CompTIA criteria and does not display a probability of passing.

## 8. Common areas of difficulty

We have not found an official CompTIA statement about which topics candidates find hardest, so the following is **[judgment]** from instructional experience and from how the objectives are phrased: performance-based questions under time pressure; distinguishing similar terms (authentication vs. authorization, IDS vs. IPS, RPO vs. RTO, MOU vs. MOA vs. SLA, control *categories* vs. control *types*); PKI and certificate troubleshooting; log interpretation; risk math (SLE, ARO, ALE); and "BEST/FIRST/MOST" wording where several options are partly correct. The curriculum spends extra time and dedicated comparison cards on each.

## 9. Supporting technical sources (per-lesson)

Lessons cite primary sources for technical claims: NIST glossary entries for core definitions, NIST SP 800-207 for Zero Trust, NIST SP 800-61 Rev. 3 for incident response (published April 2025, superseding Rev. 2 and aligned with CSF 2.0), and NIST SP 800-53 Rev. 5 for control catalogs. MITRE ATT&CK, OWASP (including the Top 10 for LLM Applications), CISA, Microsoft Learn, Cisco and cloud-provider documentation are **planned** sources for later lessons; they have not yet been read, so they are not listed as verified in SOURCES.md.

## 10. Research limitations

1. The official objectives PDF could not be downloaded directly from this environment; its content was read through an automated reader. See section 4.
2. The V7 objectives document was not read; version differences are limited to what the two official exam pages and the V8 document show.
3. We did not access CompTIA's exam-level statistics, which are not public.
4. No third-party question banks or exam dumps were used. All questions are original.
5. Sources marked unverified in `content/references/sources.ts` must not be cited in content; the validator enforces this.
