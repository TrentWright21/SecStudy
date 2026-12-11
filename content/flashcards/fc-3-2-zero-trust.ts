import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.2",
  lessonId: "les-3-2-zero-trust-access",
  status: "authored" as const,
};

export const FLASHCARDS_3_2_ZERO_TRUST: Flashcard[] = [
  { ...base, id: "fc-3-2-016", subtopicId: "3.2.b", kind: "concept", front: "Zero Trust in one line", back: "No implicit trust from network location; verify identity, device and context for every session." },
  { ...base, id: "fc-3-2-017", subtopicId: "3.2.b", kind: "acronym", front: "PE (Zero Trust)", back: "Policy engine: decides whether a subject may access a resource." },
  { ...base, id: "fc-3-2-018", subtopicId: "3.2.b", kind: "acronym", front: "PA (Zero Trust)", back: "Policy administrator: executes the decision, setting up or closing the session path." },
  { ...base, id: "fc-3-2-019", subtopicId: "3.2.b", kind: "acronym", front: "PDP", back: "Policy decision point: the policy engine plus the policy administrator." },
  { ...base, id: "fc-3-2-020", subtopicId: "3.2.b", kind: "acronym", front: "PEP", back: "Policy enforcement point: in front of the resource; enables, monitors and ends connections." },
  { ...base, id: "fc-3-2-021", subtopicId: "3.2.b", kind: "concept", front: "3.2 Zero Trust building blocks", back: "User authentication; device management (health, inventory); application access control." },
  { ...base, id: "fc-3-2-022", subtopicId: "3.2.b", kind: "term", front: "Implicit trust zone", back: "Area behind the last enforcement point where entities are trusted; keep it as small as possible." },
  { ...base, id: "fc-3-2-023", subtopicId: "3.2.c", kind: "comparison", front: "Site-to-site vs remote access VPN", back: "Site-to-site joins two networks; remote access joins one user's device to a network." },
  { ...base, id: "fc-3-2-024", subtopicId: "3.2.c", kind: "comparison", front: "Full vs split tunnel", back: "Full: all traffic through the VPN. Split: only corporate traffic; internet traffic uninspected." },
  { ...base, id: "fc-3-2-025", subtopicId: "3.2.c", kind: "concept", front: "VPN hardening (NSA/CISA)", back: "Standards-based IPsec, MFA or certs, patch immediately, disable extra features, limit ports, log activity." },
  { ...base, id: "fc-3-2-026", subtopicId: "3.2.c", kind: "term", front: "Out-of-band management", back: "Administering devices over a separate dedicated path, usable when production is down." },
  { ...base, id: "fc-3-2-027", subtopicId: "3.2.c", kind: "acronym", front: "SSE", back: "Security Service Edge: cloud-delivered secure web gateway, CASB and ZTNA." },
  { ...base, id: "fc-3-2-028", subtopicId: "3.2.c", kind: "comparison", front: "SSE vs SASE", back: "SASE = SSE security services plus SD-WAN networking." },
  { ...base, id: "fc-3-2-029", subtopicId: "3.2.c", kind: "comparison", front: "SFTP vs FTPS", back: "SFTP runs over SSH; FTPS is FTP with TLS. Both encrypt; plain FTP doesn't." },
  { ...base, id: "fc-3-2-030", subtopicId: "3.2.c", kind: "concept", front: "End-to-end encrypted messaging trade-off", back: "Intermediaries can't read content, including the company's own inspection and DLP tools." },
];
