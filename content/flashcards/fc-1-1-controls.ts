import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.1",
  lessonId: "les-1-1-controls",
  status: "authored" as const,
};

export const FLASHCARDS_1_1_CONTROLS: Flashcard[] = [
  { ...base, id: "fc-1-1-016", subtopicId: "1.1.b", kind: "concept", front: "The four control categories (SY0-801)", back: "Technical (logical), Managerial (administrative), Operational, Physical (environmental)" },
  { ...base, id: "fc-1-1-017", subtopicId: "1.1.c", kind: "concept", front: "The six control types (SY0-801)", back: "Preventive, Deterring, Detective, Corrective, Compensating, Directive" },
  { ...base, id: "fc-1-1-018", subtopicId: "1.1.b", kind: "term", front: "Operational control", back: "A routine procedure carried out mainly by people, such as log reviews or running backups." },
  { ...base, id: "fc-1-1-019", subtopicId: "1.1.b", kind: "term", front: "Managerial control", back: "A decision or document that governs security: policies, standards, risk assessments." },
  { ...base, id: "fc-1-1-020", subtopicId: "1.1.c", kind: "term", front: "Compensating control", back: "An alternative used when the preferred control is not feasible, giving comparable risk reduction.", note: "Clue words: legacy, cannot be patched, budget, business constraint." },
  { ...base, id: "fc-1-1-021", subtopicId: "1.1.c", kind: "term", front: "Directive control", back: "Tells people what to do or not do: policies, procedures, 'authorized personnel only' signs." },
  { ...base, id: "fc-1-1-022", subtopicId: "1.1.c", kind: "comparison", front: "Preventive vs deterring", back: "Preventive stops the action (lock, deny rule). Deterring only discourages it (warning sign, banner)." },
  { ...base, id: "fc-1-1-023", subtopicId: "1.1.c", kind: "comparison", front: "Detective vs corrective", back: "Detective finds the event (IDS, log review). Corrective contains or fixes it afterwards (quarantine, restore)." },
  { ...base, id: "fc-1-1-024", subtopicId: "1.1.c", kind: "scenario", front: "IDS alert on a port scan: category and type?", back: "Technical / detective" },
  { ...base, id: "fc-1-1-025", subtopicId: "1.1.c", kind: "scenario", front: "Fire suppression in a server room: category and type?", back: "Physical / corrective" },
  { ...base, id: "fc-1-1-026", subtopicId: "1.1.a", kind: "term", front: "Defense in depth", back: "Layering independent controls of different kinds so one failure does not lead to compromise." },
  { ...base, id: "fc-1-1-027", subtopicId: "1.1.a", kind: "term", front: "Least privilege", back: "Only the access needed for assigned tasks, nothing more (NIST SP 800-53 AC-6)." },
  { ...base, id: "fc-1-1-028", subtopicId: "1.1.a", kind: "concept", front: "Core Zero Trust idea (NIST SP 800-207)", back: "No implicit trust based on network location; authenticate and authorize every session to each resource with dynamic policy." },
  { ...base, id: "fc-1-1-029", subtopicId: "1.1.a", kind: "acronym", front: "PEP (Zero Trust)", back: "Policy Enforcement Point", note: "Sits in front of the resource and opens, monitors or terminates connections per the policy decision." },
  { ...base, id: "fc-1-1-030", subtopicId: "1.1.a", kind: "comparison", front: "Policy engine vs policy enforcement point", back: "The policy engine decides whether access is allowed; the PEP enforces that decision in the connection path." },
];
