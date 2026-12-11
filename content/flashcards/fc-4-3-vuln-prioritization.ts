import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.3",
  lessonId: "les-4-3-vuln-prioritization",
  status: "authored" as const,
};

export const FLASHCARDS_4_3_VULN_PRIORITIZATION: Flashcard[] = [
  { ...base, id: "fc-4-3-009", subtopicId: "4.3.b", kind: "concept", front: "Why isn't the CVSS score the priority?", back: "It measures general severity. Priority adds exploitation, exposure, asset criticality and compensating controls." },
  { ...base, id: "fc-4-3-010", subtopicId: "4.3.b", kind: "acronym", front: "EPSS", back: "Exploit Prediction Scoring System: probability (0 to 1) that a CVE is exploited in the wild within 30 days." },
  { ...base, id: "fc-4-3-011", subtopicId: "4.3.b", kind: "comparison", front: "CVSS vs EPSS vs KEV", back: "CVSS: how bad. EPSS: how likely soon. KEV: already exploited." },
  { ...base, id: "fc-4-3-012", subtopicId: "4.3.b", kind: "concept", front: "SSVC decisions", back: "Track, Track*, Attend, Act: from standard timelines up to as soon as possible with leadership attention." },
  { ...base, id: "fc-4-3-013", subtopicId: "4.3.b", kind: "scenario", front: "9.8 on an isolated lab server vs 7.2 exploited on a domain controller. Which first?", back: "The domain controller: active exploitation and asset criticality outweigh the higher base score." },
  { ...base, id: "fc-4-3-014", subtopicId: "4.3.b", kind: "process", front: "Penetration test phases (SP 800-115)", back: "Planning, discovery, attack, reporting." },
  { ...base, id: "fc-4-3-015", subtopicId: "4.3.b", kind: "concept", front: "First thing to check in a penetration test report", back: "The scope: what was tested, what was off limits, and when. No findings outside scope means nothing." },
  { ...base, id: "fc-4-3-016", subtopicId: "4.3.b", kind: "concept", front: "Risk responses to a vulnerability (SP 800-40r4)", back: "Mitigate (patch, disable, isolate), accept, transfer (insurance), avoid (remove the software or asset)." },
  { ...base, id: "fc-4-3-017", subtopicId: "4.3.b", kind: "comparison", front: "Emergency mitigation vs patch", back: "Mitigation: temporary risk reduction, often before a patch exists. Patch: the permanent fix that replaces it." },
  { ...base, id: "fc-4-3-018", subtopicId: "4.3.b", kind: "term", front: "Remediation exception", back: "Documented, approved, time-limited decision to delay a fix, with a compensating control and a risk owner." },
  { ...base, id: "fc-4-3-019", subtopicId: "4.3.b", kind: "concept", front: "How to validate remediation", back: "Rescan (the usual answer), retest by the penetration testers, and audit the process and records." },
  { ...base, id: "fc-4-3-020", subtopicId: "4.3.c", kind: "concept", front: "Internal vulnerability reporting: who gets what", back: "Owners: their findings and due dates. Management: trends, time to fix, overdue items, accepted risks." },
  { ...base, id: "fc-4-3-021", subtopicId: "4.3.c", kind: "term", front: "Bug bounty program", back: "Pays outside researchers for valid vulnerability reports within a defined scope." },
  { ...base, id: "fc-4-3-022", subtopicId: "4.3.c", kind: "term", front: "Responsible disclosure policy", back: "Published rules for reporting flaws: scope, allowed testing, how to submit, no legal action for good faith, response time." },
  { ...base, id: "fc-4-3-023", subtopicId: "4.3.c", kind: "comparison", front: "Bug bounty vs responsible disclosure policy", back: "Both invite outside reports. The bounty pays; the policy sets rules and safe harbor without requiring payment." },
];
