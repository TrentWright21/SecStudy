import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.4",
  lessonId: "les-3-4-backups-metrics",
  status: "authored" as const,
};

export const FLASHCARDS_3_4_BACKUPS_METRICS: Flashcard[] = [
  { ...base, id: "fc-3-4-016", subtopicId: "3.4.d", kind: "acronym", front: "RTO", back: "Recovery time objective: maximum acceptable downtime. Drives recovery strategy." },
  { ...base, id: "fc-3-4-017", subtopicId: "3.4.d", kind: "acronym", front: "RPO", back: "Recovery point objective: maximum acceptable data loss in time. Drives backup frequency." },
  { ...base, id: "fc-3-4-018", subtopicId: "3.4.d", kind: "formula", front: "MTBF formula", back: "Total uptime ÷ number of failures. Higher is better." },
  { ...base, id: "fc-3-4-019", subtopicId: "3.4.d", kind: "formula", front: "MTTR formula", back: "Total repair time ÷ number of failures. Lower is better." },
  { ...base, id: "fc-3-4-020", subtopicId: "3.4.d", kind: "formula", front: "Availability from MTBF and MTTR", back: "MTBF ÷ (MTBF + MTTR). Example: 245 ÷ (245 + 5) = 98%." },
  { ...base, id: "fc-3-4-021", subtopicId: "3.4.d", kind: "comparison", front: "Business continuity vs disaster recovery", back: "BC: keep essential business functions running. DR: restore IT systems and data." },
  { ...base, id: "fc-3-4-022", subtopicId: "3.4.d", kind: "term", front: "Capacity planning", back: "Ensuring enough people, technology and infrastructure for demand, including during a disruption." },
  { ...base, id: "fc-3-4-023", subtopicId: "3.4.c", kind: "term", front: "Immutable backup", back: "Can't be changed or deleted for a set period, even by admins. Defeats backup-deleting ransomware." },
  { ...base, id: "fc-3-4-024", subtopicId: "3.4.c", kind: "term", front: "Backup scope", back: "What is backed up: data plus configurations, applications, keys and system images." },
  { ...base, id: "fc-3-4-025", subtopicId: "3.4.c", kind: "term", front: "Backup retention", back: "How long backup copies are kept; long enough for late-discovered problems and legal needs." },
  { ...base, id: "fc-3-4-026", subtopicId: "3.4.c", kind: "comparison", front: "Incremental vs differential backup", back: "Incremental: changes since last backup of any kind. Differential: changes since last full." },
  { ...base, id: "fc-3-4-027", subtopicId: "3.4.c", kind: "term", front: "Restoration testing", back: "Actually restoring from backup to prove it works and to time it against the RTO." },
  { ...base, id: "fc-3-4-028", subtopicId: "3.4.c", kind: "term", front: "Parallel processing (DR test)", back: "Recovery systems run alongside production and results are compared; no interruption." },
  { ...base, id: "fc-3-4-029", subtopicId: "3.4.c", kind: "term", front: "Failover", back: "Switching operations to a standby system or alternate site; most realistic and riskiest test." },
  { ...base, id: "fc-3-4-030", subtopicId: "3.4.c", kind: "concept", front: "DR test types from least to most risk", back: "Simulation, restoration testing, parallel processing, failover." },
];
