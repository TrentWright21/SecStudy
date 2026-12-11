import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.4",
  lessonId: "les-2-4-system-code-vulns",
  status: "authored" as const,
};

export const FLASHCARDS_2_4: Flashcard[] = [
  { ...base, id: "fc-2-4-001", subtopicId: "2.4.a", kind: "comparison", front: "Unpatched vs unsupported", back: "Unpatched: a fix exists but isn't applied. Unsupported: the vendor no longer makes fixes." },
  { ...base, id: "fc-2-4-002", subtopicId: "2.4.a", kind: "concept", front: "What to do with a system you can't patch or replace yet", back: "Isolate it and add compensating controls: segmentation, strict access, extra monitoring." },
  { ...base, id: "fc-2-4-003", subtopicId: "2.4.a", kind: "term", front: "Unmanaged system", back: "A device outside inventory and management tools, so nobody patches or monitors it." },
  { ...base, id: "fc-2-4-004", subtopicId: "2.4.a", kind: "concept", front: "Ports and services as attack surface", back: "Every listening service can be attacked; disable what isn't needed, restrict the rest." },
  { ...base, id: "fc-2-4-005", subtopicId: "2.4.b", kind: "acronym", front: "TOCTOU", back: "Time-of-check to time-of-use: resource changes between check and use (CWE-367)." },
  { ...base, id: "fc-2-4-006", subtopicId: "2.4.b", kind: "term", front: "Malicious update", back: "A compromised software update that delivers malware under a trusted name." },
  { ...base, id: "fc-2-4-007", subtopicId: "2.4.b", kind: "term", front: "Hardcoded secret", back: "A password, key or token written into code or config (CWE-798); rotate if exposed." },
  { ...base, id: "fc-2-4-008", subtopicId: "2.4.b", kind: "concept", front: "Unsafe exception handling: two risks", back: "Failing into an insecure state, and error messages that leak sensitive details (CWE-209)." },
  { ...base, id: "fc-2-4-009", subtopicId: "2.4.c", kind: "term", front: "VM escape", back: "Code in a guest VM breaking out to affect the hypervisor or other guests." },
  { ...base, id: "fc-2-4-010", subtopicId: "2.4.c", kind: "concept", front: "Defenses against zero-days", back: "Defense in depth, segmentation, least privilege, allowlisting, behavior-based detection." },
  { ...base, id: "fc-2-4-011", subtopicId: "2.4.c", kind: "concept", front: "Examples of cryptographic vulnerabilities", back: "Deprecated algorithms (MD5, SHA-1 signatures, DES), old SSL/TLS, short keys, weak randomness, poor key management." },
  { ...base, id: "fc-2-4-012", subtopicId: "2.4.f", kind: "concept", front: "Why deleting a leaked secret from a repo isn't enough", back: "It stays in commit history and may already be copied; rotate it." },
  { ...base, id: "fc-2-4-013", subtopicId: "2.4.f", kind: "concept", front: "Control for public object storage exposure", back: "Block public access by default and audit bucket policies." },
  { ...base, id: "fc-2-4-014", subtopicId: "2.4.f", kind: "term", front: "Misconfiguration", back: "An unsafe setting (defaults, open rules, verbose errors) rather than a code flaw." },
  { ...base, id: "fc-2-4-015", subtopicId: "2.4.a", kind: "concept", front: "How NIST SP 800-40r4 frames patching", back: "A critical part of preventive maintenance and a cost of doing business." },
];
