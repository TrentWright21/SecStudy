import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.1",
  lessonId: "les-4-1-hardening-deception",
  status: "authored" as const,
};

export const FLASHCARDS_4_1_HARDENING_DECEPTION: Flashcard[] = [
  { ...base, id: "fc-4-1-001", subtopicId: "4.1.a", kind: "concept", front: "4.1 core mitigation techniques", back: "Segmentation, access controls, hardening, sandboxing, monitoring/alerting." },
  { ...base, id: "fc-4-1-002", subtopicId: "4.1.a", kind: "term", front: "Hardening", back: "Reducing attack surface: remove what isn't needed, secure what remains." },
  { ...base, id: "fc-4-1-003", subtopicId: "4.1.a", kind: "process", front: "Server hardening steps (NIST SP 800-123)", back: "Patch OS, remove unneeded services, configure authentication, set resource controls, add host controls, test." },
  { ...base, id: "fc-4-1-004", subtopicId: "4.1.a", kind: "term", front: "Secure baseline", back: "A documented, approved configuration for a system type; deploy it and watch for drift." },
  { ...base, id: "fc-4-1-005", subtopicId: "4.1.a", kind: "concept", front: "First hardening step for a new device", back: "Change default credentials (and disable unneeded default accounts and services)." },
  { ...base, id: "fc-4-1-006", subtopicId: "4.1.a", kind: "term", front: "Lateral movement", back: "An attacker spreading from the first compromised system to others. Limited by segmentation." },
  { ...base, id: "fc-4-1-007", subtopicId: "4.1.a", kind: "scenario", front: "Legacy device can't be patched. Best mitigation?", back: "Segment or isolate it and allow only required traffic (compensating control)." },
  { ...base, id: "fc-4-1-008", subtopicId: "4.1.a", kind: "term", front: "Sandbox", back: "A restricted, controlled environment for running untrusted code or files safely." },
  { ...base, id: "fc-4-1-009", subtopicId: "4.1.a", kind: "comparison", front: "Segmentation vs isolation", back: "Segmentation: controlled zones that still communicate. Isolation: cut off entirely." },
  { ...base, id: "fc-4-1-010", subtopicId: "4.1.b", kind: "term", front: "Honeypot", back: "A decoy system designed to attract attackers; any connection is suspicious." },
  { ...base, id: "fc-4-1-011", subtopicId: "4.1.b", kind: "term", front: "Honeynet", back: "A network of honeypots imitating a real environment." },
  { ...base, id: "fc-4-1-012", subtopicId: "4.1.b", kind: "term", front: "Honeyfile", back: "A bait file with a tempting name that alerts when opened or copied." },
  { ...base, id: "fc-4-1-013", subtopicId: "4.1.b", kind: "term", front: "Honeytoken", back: "Bait data (fake key, credential, record) that is never used legitimately; use means theft." },
  { ...base, id: "fc-4-1-014", subtopicId: "4.1.b", kind: "term", front: "Canary account", back: "A decoy account nobody uses; any sign-in attempt signals an intruder." },
  { ...base, id: "fc-4-1-015", subtopicId: "4.1.b", kind: "concept", front: "Why deception alerts are high confidence", back: "Decoys have no legitimate use, so there's almost no normal activity to cause false alarms." },
];
