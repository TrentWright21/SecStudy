import type { Flashcard } from "@/lib/content/schemas";

const data = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.3",
  lessonId: "les-3-3-data-fundamentals",
  status: "authored" as const,
};
const idm = { ...data, objectiveId: "3.2", subtopicId: "3.2.d" };

export const FLASHCARDS_3_3_DATA_FUNDAMENTALS: Flashcard[] = [
  { ...idm, id: "fc-3-2-031", kind: "acronym", front: "gMSA", back: "Group Managed Service Account: OS-managed, auto-rotated password; usable across multiple servers." },
  { ...idm, id: "fc-3-2-032", kind: "concept", front: "gMSA password facts", back: "240-byte random password, changed every 30 days by the OS; no human needs to know it." },
  { ...idm, id: "fc-3-2-033", kind: "term", front: "Privilege creep", back: "Access that accumulates as people change roles or get exceptions that are never removed." },
  { ...idm, id: "fc-3-2-034", kind: "concept", front: "How to stop privilege creep", back: "Remove old-role access on transfer, expire temporary grants, run regular access reviews, use role-based access." },
  { ...idm, id: "fc-3-2-035", kind: "concept", front: "Least privilege admin accounts", back: "Separate standard account for daily work; privileged account only for admin tasks." },
  { ...data, id: "fc-3-3-001", subtopicId: "3.3.a", kind: "comparison", front: "Structured vs unstructured data", back: "Structured: fits a model (database rows). Unstructured: documents, email, images, video." },
  { ...data, id: "fc-3-3-002", subtopicId: "3.3.a", kind: "term", front: "Data at rest", back: "Stored data. Protect with encryption at rest, access control and key management." },
  { ...data, id: "fc-3-3-003", subtopicId: "3.3.a", kind: "term", front: "Data in transit", back: "Data moving across a network. Protect with TLS, IPsec or SSH." },
  { ...data, id: "fc-3-3-004", subtopicId: "3.3.a", kind: "term", front: "Data in use", back: "Data being processed or viewed, usually decrypted. Protect with access control, sessions, endpoints, secure enclaves." },
  { ...data, id: "fc-3-3-005", subtopicId: "3.3.b", kind: "term", front: "Top secret", back: "Disclosure could cause exceptionally grave damage to national security (EO 13526)." },
  { ...data, id: "fc-3-3-006", subtopicId: "3.3.b", kind: "term", front: "Secret (classification)", back: "Disclosure could cause serious damage to national security." },
  { ...data, id: "fc-3-3-007", subtopicId: "3.3.b", kind: "term", front: "Confidential (government)", back: "Disclosure could cause damage to national security." },
  { ...data, id: "fc-3-3-008", subtopicId: "3.3.b", kind: "term", front: "Public (label)", back: "Approved for anyone; no harm if disclosed." },
  { ...data, id: "fc-3-3-009", subtopicId: "3.3.b", kind: "comparison", front: "Restricted vs critical", back: "Restricted: very few may see it. Critical: the business can't run without it." },
  { ...data, id: "fc-3-3-010", subtopicId: "3.3.b", kind: "concept", front: "Why classify data?", back: "Labels set handling rules and focus the strongest controls on the most sensitive or critical data." },
];
