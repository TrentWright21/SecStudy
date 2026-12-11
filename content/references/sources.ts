import type { SourceRef } from "@/lib/content/schemas";

/**
 * Source registry. `verified: true` means the page was actually opened and read
 * during research (see docs/SOURCES.md for what each one supports).
 * Never mark a source verified that was not read.
 */
export const SOURCES: SourceRef[] = [
  {
    id: "comptia-secplus-v8",
    title: "CompTIA Security+ Certification V8 (SY0-801) exam page",
    url: "https://www.comptia.org/en-us/certifications/security/v8/",
    publisher: "CompTIA",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "comptia-secplus-v8-objectives",
    title: "CompTIA Security+ SY0-801 V8 Exam Objectives, document version 2.0",
    url: "https://lecbyo.files.cmp.optimizely.com/download/77f3bd3223ac11f180820e495f189928",
    publisher: "CompTIA",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "comptia-secplus-v7",
    title: "CompTIA Security+ V7 (SY0-701) exam page",
    url: "https://www.comptia.org/en/certifications/security/v7/",
    publisher: "CompTIA",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "comptia-pbq",
    title: "What Is a Performance-Based Question?",
    url: "https://www.comptia.org/en-us/blog/what-is-a-performance-based-question/",
    publisher: "CompTIA",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-sp800-207",
    title: "NIST SP 800-207, Zero Trust Architecture",
    url: "https://csrc.nist.gov/pubs/sp/800/207/final",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-sp800-61r3",
    title: "NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management",
    url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-glossary-confidentiality",
    title: "NIST CSRC Glossary: confidentiality",
    url: "https://csrc.nist.gov/glossary/term/confidentiality",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-glossary-integrity",
    title: "NIST CSRC Glossary: integrity",
    url: "https://csrc.nist.gov/glossary/term/integrity",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-glossary-availability",
    title: "NIST CSRC Glossary: availability",
    url: "https://csrc.nist.gov/glossary/term/availability",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-glossary-nonrepudiation",
    title: "NIST CSRC Glossary: non-repudiation",
    url: "https://csrc.nist.gov/glossary/term/non_repudiation",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "nist-sp800-53r5",
    title: "NIST SP 800-53 Rev. 5, Security and Privacy Controls for Information Systems and Organizations",
    url: "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final",
    publisher: "NIST",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "dunlosky-2013",
    title: "Dunlosky et al. (2013), Improving Students' Learning With Effective Learning Techniques",
    url: "https://www.psychologicalscience.org/journals/pspi/1529100612453266/",
    publisher: "Psychological Science in the Public Interest",
    verified: true,
    accessed: "2026-12-11",
  },
  {
    id: "ts-fsrs",
    title: "ts-fsrs: Free Spaced Repetition Scheduler for TypeScript",
    url: "https://github.com/open-spaced-repetition/ts-fsrs",
    publisher: "open-spaced-repetition",
    verified: true,
    accessed: "2026-12-11",
  },
];

export const SOURCE_BY_ID = new Map(SOURCES.map((s) => [s.id, s]));
