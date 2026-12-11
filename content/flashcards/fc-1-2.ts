import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.2",
  lessonId: "les-1-2-change-management",
  status: "authored" as const,
};

export const FLASHCARDS_1_2: Flashcard[] = [
  { ...base, id: "fc-1-2-001", subtopicId: "1.2.a", kind: "acronym", front: "CAB", back: "Change Advisory Board" },
  { ...base, id: "fc-1-2-002", subtopicId: "1.2.a", kind: "acronym", front: "SOP", back: "Standard Operating Procedure" },
  { ...base, id: "fc-1-2-003", subtopicId: "1.2.a", kind: "term", front: "Backout plan", back: "Pre-planned steps and triggers to revert a change to the last known good state." },
  { ...base, id: "fc-1-2-004", subtopicId: "1.2.a", kind: "term", front: "Fail forward", back: "Fixing a failed change with a further change because rolling back is impossible or riskier." },
  { ...base, id: "fc-1-2-005", subtopicId: "1.2.a", kind: "term", front: "Impact analysis", back: "Assessing what a change affects: dependencies, downtime, users and security posture." },
  { ...base, id: "fc-1-2-006", subtopicId: "1.2.a", kind: "comparison", front: "Owner vs stakeholder (change)", back: "Owner is accountable for the change; stakeholders are those affected who are consulted or informed." },
  { ...base, id: "fc-1-2-007", subtopicId: "1.2.a", kind: "process", front: "Order before CAB approval", back: "Request with owner, impact analysis, testing, backout plan, then CAB approval, window, implement, document." },
  { ...base, id: "fc-1-2-008", subtopicId: "1.2.a", kind: "term", front: "Maintenance window", back: "An agreed time when changes may be made because disruption is acceptable." },
  { ...base, id: "fc-1-2-009", subtopicId: "1.2.b", kind: "comparison", front: "Allow list vs deny list", back: "Allow list permits only listed items; deny list blocks only listed items." },
  { ...base, id: "fc-1-2-010", subtopicId: "1.2.b", kind: "scenario", front: "New agent blocked on production endpoints after a rollout. Likely cause?", back: "Application allow list was not updated as part of the change." },
  { ...base, id: "fc-1-2-011", subtopicId: "1.2.b", kind: "term", front: "Dependency (change management)", back: "A component another relies on, so changing one forces changes to the other." },
  { ...base, id: "fc-1-2-012", subtopicId: "1.2.b", kind: "concept", front: "Why restarts matter in change planning", back: "They cause downtime, drop sessions and may fail to come back; plan and verify them." },
  { ...base, id: "fc-1-2-013", subtopicId: "1.2.c", kind: "concept", front: "Last step of every change", back: "Update diagrams, policies and procedures so documentation matches reality." },
  { ...base, id: "fc-1-2-014", subtopicId: "1.2.d", kind: "concept", front: "Two security benefits of version control", back: "A history of who changed what and when (accountability), and a reliable path back to a known good version." },
  { ...base, id: "fc-1-2-015", subtopicId: "1.2.a", kind: "concept", front: "NIST SP 800-53 controls for change management", back: "CM-3 Configuration Change Control and CM-4 Impact Analyses." },
];
