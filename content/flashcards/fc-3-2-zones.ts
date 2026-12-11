import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.2",
  lessonId: "les-3-2-zones-placement",
  subtopicId: "3.2.a",
  status: "authored" as const,
};

export const FLASHCARDS_3_2_ZONES: Flashcard[] = [
  { ...base, id: "fc-3-2-001", kind: "term", front: "Security zone", back: "A group of systems with similar trust and security needs, separated by controlled boundaries." },
  { ...base, id: "fc-3-2-002", kind: "term", front: "Screened subnet (DMZ)", back: "A zone for internet-facing services, between the internet and the internal network." },
  { ...base, id: "fc-3-2-003", kind: "concept", front: "What belongs in the DMZ?", back: "Public web servers, inbound email relays, reverse proxies: anything the internet must reach." },
  { ...base, id: "fc-3-2-004", kind: "concept", front: "Common security zones", back: "Untrusted (internet), DMZ, internal, restricted, management, guest." },
  { ...base, id: "fc-3-2-005", kind: "concept", front: "Default rule between zones", back: "Block all traffic not expressly permitted; allow only specific needed flows." },
  { ...base, id: "fc-3-2-006", kind: "comparison", front: "IDS vs IPS placement", back: "IPS: inline so it can block. IDS: usually passive on a tap or SPAN port, alerts only." },
  { ...base, id: "fc-3-2-007", kind: "term", front: "Network tap", back: "Hardware that copies traffic from a link to a monitoring device." },
  { ...base, id: "fc-3-2-008", kind: "acronym", front: "SPAN port", back: "Switched Port Analyzer: switch port mirroring that copies traffic to a monitoring port." },
  { ...base, id: "fc-3-2-009", kind: "comparison", front: "Forward vs reverse proxy", back: "Forward: for internal users going out. Reverse: in front of servers for inbound requests." },
  { ...base, id: "fc-3-2-010", kind: "term", front: "Jump server", back: "A hardened host in a management zone; the only path administrators use to reach servers." },
  { ...base, id: "fc-3-2-011", kind: "term", front: "Attack surface", back: "All points where an attacker could try to enter or extract data." },
  { ...base, id: "fc-3-2-012", kind: "term", front: "Diversity (architecture)", back: "Different vendors or technologies at different layers so one flaw can't defeat every layer." },
  { ...base, id: "fc-3-2-013", kind: "term", front: "Fail closed (fail secure)", back: "On failure, block traffic or stay locked. Favors confidentiality and integrity." },
  { ...base, id: "fc-3-2-014", kind: "term", front: "Fail open", back: "On failure, pass traffic or unlock. Favors availability and life safety." },
  { ...base, id: "fc-3-2-015", kind: "concept", front: "Why put firewalls inside the network?", back: "Internal host-to-host attacks never cross the perimeter firewall." },
];
