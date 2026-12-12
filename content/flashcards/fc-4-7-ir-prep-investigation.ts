import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.7",
  lessonId: "les-4-7-ir-prep-investigation",
  status: "authored" as const,
};

export const FLASHCARDS_4_7_IR_PREP_INVESTIGATION: Flashcard[] = [
  { ...base, id: "fc-4-7-001", subtopicId: "4.7.a", kind: "process", front: "Classic incident response life cycle", back: "Preparation; detection and analysis; containment, eradication and recovery; post-incident activity." },
  { ...base, id: "fc-4-7-002", subtopicId: "4.7.a", kind: "term", front: "Tabletop exercise", back: "A discussion-based exercise: people talk through their roles and responses to a scenario presented by a facilitator. No systems are touched." },
  { ...base, id: "fc-4-7-003", subtopicId: "4.7.a", kind: "comparison", front: "Tabletop exercise vs simulation", back: "Tabletop: talk through a scenario. Simulation: imitate the attack in practice so people and tools actually respond." },
  { ...base, id: "fc-4-7-004", subtopicId: "4.7.a", kind: "term", front: "Incident response playbook", back: "Documented, actionable steps for one type of incident, such as ransomware: what to check, who to call, what to isolate." },
  { ...base, id: "fc-4-7-005", subtopicId: "4.7.a", kind: "comparison", front: "Training vs testing (incident response)", back: "Training gives people knowledge for their role. Testing checks that a system or procedure works, with a pass or fail result." },
  { ...base, id: "fc-4-7-006", subtopicId: "4.7.a", kind: "concept", front: "Incident response roles named in SP 800-61", back: "Leadership, incident handlers, technology professionals, legal, public affairs, HR, physical security, asset owners, third parties." },
  { ...base, id: "fc-4-7-007", subtopicId: "4.7.b", kind: "comparison", front: "Event vs incident", back: "Event: any observable occurrence. Incident: an occurrence that actually or imminently harms security or violates policy." },
  { ...base, id: "fc-4-7-008", subtopicId: "4.7.b", kind: "comparison", front: "Internal vs external advisory", back: "Internal: a report from inside, such as a user or the help desk. External: from a vendor, agency, sharing group, researcher or customer." },
  { ...base, id: "fc-4-7-009", subtopicId: "4.7.b", kind: "term", front: "Threat hunting", back: "Proactively searching for attackers who have not triggered an alert, usually starting from a hypothesis based on threat intelligence." },
  { ...base, id: "fc-4-7-010", subtopicId: "4.7.b", kind: "process", front: "Forensic process (SP 800-86)", back: "Collection, examination, analysis, reporting." },
  { ...base, id: "fc-4-7-011", subtopicId: "4.7.b", kind: "process", front: "Order of volatility", back: "Registers and cache; memory, processes and network state; temporary files; disk; remote logs; physical configuration; archival media." },
  { ...base, id: "fc-4-7-012", subtopicId: "4.7.b", kind: "term", front: "Chain of custody", back: "The documented history of who collected, held, transferred and examined evidence, with dates and times. A gap lets the evidence be challenged." },
  { ...base, id: "fc-4-7-013", subtopicId: "4.7.b", kind: "term", front: "E-discovery", back: "Identifying, preserving, collecting, reviewing and producing electronically stored information (ESI) for a legal matter." },
  { ...base, id: "fc-4-7-014", subtopicId: "4.7.b", kind: "term", front: "Preservation (evidence)", back: "Protecting data that may be evidence from alteration or deletion, including suspending routine deletion. When unsure, preserve." },
  { ...base, id: "fc-4-7-015", subtopicId: "4.7.b", kind: "concept", front: "How is the integrity of digital evidence demonstrated?", back: "Hash it at collection, verify the hash later, examine only copies, and keep the original secured with a custody log." },
];
