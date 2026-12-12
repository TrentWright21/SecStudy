import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.7",
  lessonId: "les-4-7-ir-containment-post",
  status: "authored" as const,
};

export const FLASHCARDS_4_7_IR_CONTAINMENT_POST: Flashcard[] = [
  { ...base, id: "fc-4-7-016", subtopicId: "4.7.c", kind: "term", front: "Containment (incident response)", back: "Actions that limit the spread and damage of an incident in progress. It buys time; it does not remove the cause." },
  { ...base, id: "fc-4-7-017", subtopicId: "4.7.c", kind: "comparison", front: "Isolation vs quarantine", back: "Isolation: cut a system off from the network where it stands. Quarantine: move a file, message or device into a restricted holding area." },
  { ...base, id: "fc-4-7-018", subtopicId: "4.7.c", kind: "concept", front: "Ransomware found on a PC: isolate it or power it off?", back: "Isolate it. Power off only if it cannot be disconnected, because powering off destroys the evidence held in memory." },
  { ...base, id: "fc-4-7-019", subtopicId: "4.7.c", kind: "term", front: "Negotiation (incident response)", back: "Communication with an attacker about an extortion demand. A leadership decision taken with legal counsel, never something staff start on their own." },
  { ...base, id: "fc-4-7-020", subtopicId: "4.7.c", kind: "concept", front: "Three things paying a ransom does not do", back: "It does not guarantee the data comes back, does not remove the attacker from the network, and does not cancel the duty to report." },
  { ...base, id: "fc-4-7-021", subtopicId: "4.7.c", kind: "concept", front: "Who decides how to answer a ransom demand?", back: "Senior leadership with legal counsel, usually with the cyber insurer, law enforcement and an incident response firm. Record the reasoning." },
  { ...base, id: "fc-4-7-022", subtopicId: "4.7.c", kind: "comparison", front: "Eradication vs recovery", back: "Eradication removes malware, attacker access and the exploited weakness. Recovery restores systems and data and verifies them." },
  { ...base, id: "fc-4-7-023", subtopicId: "4.7.c", kind: "process", front: "Recovery steps (SP 800-61)", back: "Check backups before use; restore essential services first; verify with system owners; monitor; declare the end against agreed criteria." },
  { ...base, id: "fc-4-7-024", subtopicId: "4.7.c", kind: "concept", front: "When are passwords reset after ransomware?", back: "Once the environment has been fully cleaned and rebuilt. A password changed while the attacker is still inside can be stolen again." },
  { ...base, id: "fc-4-7-025", subtopicId: "4.7.d", kind: "term", front: "Mandatory reporting", back: "Notification that a law, regulation or contract requires, usually to a deadline that starts when the organization becomes aware." },
  { ...base, id: "fc-4-7-026", subtopicId: "4.7.d", kind: "concept", front: "GDPR Article 33 breach notification", back: "Notify the supervisory authority without undue delay and, where feasible, within 72 hours of becoming aware. Details may follow in phases." },
  { ...base, id: "fc-4-7-027", subtopicId: "4.7.d", kind: "concept", front: "Four notification audiences in objective 4.7", back: "Stakeholders, customers, law enforcement, and whoever must be told under mandatory reporting rules." },
  { ...base, id: "fc-4-7-028", subtopicId: "4.7.d", kind: "term", front: "Root cause analysis", back: "Finding the underlying reason an incident was possible. Keep asking why until the answer is something the organization can fix." },
  { ...base, id: "fc-4-7-029", subtopicId: "4.7.d", kind: "term", front: "Lessons-learned review", back: "A blameless meeting after an incident: what happened, what worked, what did not, what changes. Each change gets an owner and a date." },
  { ...base, id: "fc-4-7-030", subtopicId: "4.7.d", kind: "term", front: "After-action report", back: "The written post-incident record: summary, timeline, impact, root cause, response and recovery actions, and agreed improvements." },
];
