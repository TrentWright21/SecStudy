import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.1",
  lessonId: "les-3-1-infrastructure-models",
  status: "authored" as const,
};

export const FLASHCARDS_3_1_INFRASTRUCTURE: Flashcard[] = [
  { ...base, id: "fc-3-1-016", subtopicId: "3.1.b", kind: "acronym", front: "OT (operational technology)", back: "Programmable systems that interact with the physical environment, such as industrial control and building automation." },
  { ...base, id: "fc-3-1-017", subtopicId: "3.1.b", kind: "concept", front: "OT security priority order", back: "Safety overarching; then integrity and availability; then confidentiality." },
  { ...base, id: "fc-3-1-018", subtopicId: "3.1.b", kind: "concept", front: "How to patch OT", back: "As quickly as possible, but only after testing under field conditions, in a planned window." },
  { ...base, id: "fc-3-1-019", subtopicId: "3.1.b", kind: "concept", front: "Separating corporate IT from OT", back: "DMZ with firewalls so no traffic passes directly; separate credentials; unidirectional gateways where data only flows out." },
  { ...base, id: "fc-3-1-020", subtopicId: "3.1.b", kind: "term", front: "Unidirectional gateway", back: "A device that lets data flow in only one direction, e.g. out of OT to the office." },
  { ...base, id: "fc-3-1-021", subtopicId: "3.1.b", kind: "term", front: "Air-gapped network", back: "A network with no connection to untrusted networks such as the internet." },
  { ...base, id: "fc-3-1-022", subtopicId: "3.1.b", kind: "concept", front: "What can still cross an air gap?", back: "Removable media, people (insiders) and any forgotten wireless or maintenance link." },
  { ...base, id: "fc-3-1-023", subtopicId: "3.1.b", kind: "term", front: "Microservices", back: "An application built from small, independently deployed services that talk over APIs." },
  { ...base, id: "fc-3-1-024", subtopicId: "3.1.b", kind: "comparison", front: "Microservices: gain vs cost", back: "Gain: isolated failures, least privilege per service, independent scaling. Cost: more APIs to secure and harder monitoring." },
  { ...base, id: "fc-3-1-025", subtopicId: "3.1.b", kind: "term", front: "Circuit breaker", back: "Stops calls to a failing service so the failure doesn't cascade." },
  { ...base, id: "fc-3-1-026", subtopicId: "3.1.b", kind: "comparison", front: "Logical vs physical segmentation", back: "Logical: VLANs, subnets, ACLs, firewall rules on shared gear. Physical: separate hardware and cabling." },
  { ...base, id: "fc-3-1-027", subtopicId: "3.1.b", kind: "concept", front: "On-premises: security implications", back: "Full control and visibility, but full responsibility for facilities, power, patching, hardware and recovery." },
  { ...base, id: "fc-3-1-028", subtopicId: "3.1.c", kind: "concept", front: "3.1 technical considerations", back: "Availability, resilience, proprietary vs open source, usability, responsibility, compute, power requirements, ease of recovery." },
  { ...base, id: "fc-3-1-029", subtopicId: "3.1.d", kind: "concept", front: "3.1 business considerations", back: "Data sovereignty, data classification, cost, ownership, environmental requirements, scalability, risk." },
  { ...base, id: "fc-3-1-030", subtopicId: "3.1.d", kind: "term", front: "Data sovereignty", back: "Data is subject to the laws of the country where it is stored or processed." },
];
