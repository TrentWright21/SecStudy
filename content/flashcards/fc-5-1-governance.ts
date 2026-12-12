import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "5.1",
  lessonId: "les-5-1-governance",
  status: "authored" as const,
};

export const FLASHCARDS_5_1_GOVERNANCE: Flashcard[] = [
  { ...base, id: "fc-5-1-001", subtopicId: "5.1.c", kind: "comparison", front: "Policy vs standard", back: "Policy: what management requires and why, approved at senior level. Standard: the specific, measurable, compulsory requirement that satisfies it." },
  { ...base, id: "fc-5-1-002", subtopicId: "5.1.a", kind: "comparison", front: "Standard vs guideline", back: "A standard is compulsory (must, shall). A guideline is recommended practice (should, consider) and leaves room for judgement." },
  { ...base, id: "fc-5-1-003", subtopicId: "5.1.b", kind: "term", front: "Procedure (governance document)", back: "Step-by-step instructions for carrying out a task in line with the applicable policies, standards and guidelines." },
  { ...base, id: "fc-5-1-004", subtopicId: "5.1.c", kind: "concept", front: "Three types of policy (SP 800-12)", back: "Program policy sets up the security programme. Issue-specific policy covers one topic, such as BYOD. System-specific policy covers one system." },
  { ...base, id: "fc-5-1-005", subtopicId: "5.1.a", kind: "concept", front: "Two meanings of baseline (NIST glossary)", back: "A control baseline: a predefined starting set of controls, then tailored. A configuration baseline: the formally approved state of a system at a point in time." },
  { ...base, id: "fc-5-1-006", subtopicId: "5.1.a", kind: "term", front: "Reference architecture", back: "A template design for a type of solution, showing the components and how they fit together. You adapt it; you do not configure from it." },
  { ...base, id: "fc-5-1-007", subtopicId: "5.1.a", kind: "term", front: "Implementation guide", back: "Detailed instructions for deploying a product or meeting a requirement. Also called a hardening guide, security guide or STIG. Test on non-production first." },
  { ...base, id: "fc-5-1-008", subtopicId: "5.1.a", kind: "acronym", front: "RFC", back: "Request for comments: the document series that specifies internet protocols. Each has a status, and not every RFC is a standard." },
  { ...base, id: "fc-5-1-009", subtopicId: "5.1.a", kind: "concept", front: "How does an external benchmark become mandatory inside an organization?", back: "An internal standard adopts it, for example 'all servers must meet the level 1 profile', and records the approved exceptions with reasons." },
  { ...base, id: "fc-5-1-010", subtopicId: "5.1.b", kind: "comparison", front: "SOP vs runbook", back: "SOP: the approved way to do a routine task, the same every time. Runbook: detailed, system-specific steps for an operational task or known fault." },
  { ...base, id: "fc-5-1-011", subtopicId: "5.1.b", kind: "comparison", front: "Business continuity plan vs disaster recovery plan", back: "BCP: keeps essential business processes going (people, premises, suppliers). DRP: restores information systems, often at an alternate site, and supports the BCP." },
  { ...base, id: "fc-5-1-012", subtopicId: "5.1.c", kind: "comparison", front: "AUP vs BYOD policy", back: "AUP: what people may do with the organization's systems. BYOD: the conditions for using a personal device for work, including what may be seen and wiped." },
  { ...base, id: "fc-5-1-013", subtopicId: "5.1.c", kind: "term", front: "Clean desk policy", back: "Papers, removable media and devices are locked away, and screens locked, whenever a desk is unattended." },
  { ...base, id: "fc-5-1-014", subtopicId: "5.1.c", kind: "comparison", front: "Classification vs retention vs disposal", back: "Classification: how sensitive the data is. Retention: how long it is kept. Disposal: how it is destroyed when that time is up." },
  { ...base, id: "fc-5-1-015", subtopicId: "5.1.c", kind: "concept", front: "What makes a governance document valid?", back: "A named owner, approval at the right level, a version and a recent review, and a clear link to the policy it supports." },
];
