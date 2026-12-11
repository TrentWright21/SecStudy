import type { Flashcard } from "@/lib/content/schemas";

const assets = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.2",
  subtopicId: "4.2.a",
  lessonId: "les-4-2-assets-identification",
  status: "authored" as const,
};
const ident = { ...assets, objectiveId: "4.3", subtopicId: "4.3.a" };

export const FLASHCARDS_4_2_ASSETS_IDENTIFICATION: Flashcard[] = [
  { ...assets, id: "fc-4-2-001", kind: "process", front: "Asset management life cycle (5 stages)", back: "Planning/scoping, acquisition/procurement, assignment/accounting, monitoring/asset tracking, disposal/decommissioning." },
  { ...assets, id: "fc-4-2-002", kind: "term", front: "Asset owner", back: "The named person or team responsible for an asset and for decisions about it: patching, access, retirement." },
  { ...assets, id: "fc-4-2-003", kind: "concept", front: "Why classify assets?", back: "Sensitivity and criticality set the priority for protection, patching and incident response." },
  { ...assets, id: "fc-4-2-004", kind: "comparison", front: "Inventory vs enumeration", back: "Inventory: the record of what you believe you have. Enumeration: discovering what is really there, to test the record." },
  { ...assets, id: "fc-4-2-005", kind: "process", front: "Decommissioning an asset: the steps", back: "Honor data retention, sanitize or destroy media, keep evidence, remove accounts, certificates, rules and DNS, update the inventory." },
  { ...assets, id: "fc-4-2-006", kind: "term", front: "Certificate of destruction", back: "Written evidence of what media was destroyed, how, when and by whom; needed when a third party does the work." },
  { ...assets, id: "fc-4-2-007", kind: "scenario", front: "A scan finds a device that isn't in the inventory. What now?", back: "Identify it and its owner (IPAM, lease history, physical check), then record and manage it, or remove it." },
  { ...ident, id: "fc-4-3-001", kind: "concept", front: "Vulnerability identification methods (4.3)", back: "Scanning, IP address management (IPAM), cloud security posture management (CSPM), source code review." },
  { ...ident, id: "fc-4-3-002", kind: "comparison", front: "Credentialed vs non-credentialed scan", back: "Credentialed signs in and reads real patch levels: more accurate. Non-credentialed sees only what's exposed on the network." },
  { ...ident, id: "fc-4-3-003", kind: "process", front: "Before running a vulnerability scan", back: "Update signatures, confirm scope against inventory and IPAM, schedule to limit disruption, suppress denial-of-service tests." },
  { ...ident, id: "fc-4-3-004", kind: "acronym", front: "IPAM", back: "IP address management: planning, tracking and auditing the address space with DHCP and DNS." },
  { ...ident, id: "fc-4-3-005", kind: "acronym", front: "CSPM", back: "Cloud security posture management: continuously checks cloud configuration against security policy and best practice." },
  { ...ident, id: "fc-4-3-006", kind: "concept", front: "Typical CSPM findings", back: "Public storage, admin without MFA, management ports open to the internet, unencrypted disks, logging switched off." },
  { ...ident, id: "fc-4-3-007", kind: "comparison", front: "Vulnerability scanner vs CSPM", back: "Scanner: known flaws and missing patches on hosts. CSPM: misconfigured cloud services, checked through the provider's management layer." },
  { ...ident, id: "fc-4-3-008", kind: "term", front: "Source code review", back: "People and tools examine human-readable code for flaws before release: peer review plus static analysis." },
];
