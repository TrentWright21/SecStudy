import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.1",
  lessonId: "les-4-1-app-email-security",
  status: "authored" as const,
};

export const FLASHCARDS_4_1_APP_EMAIL: Flashcard[] = [
  { ...base, id: "fc-4-1-031", subtopicId: "4.1.e", kind: "acronym", front: "DLP", back: "Data loss prevention: detects sensitive data and blocks it leaving via endpoint, network/email or cloud." },
  { ...base, id: "fc-4-1-032", subtopicId: "4.1.e", kind: "comparison", front: "Agent-based filtering vs centralized proxy", back: "Agent: follows the device anywhere. Proxy: one policy and log for all traffic routed through it." },
  { ...base, id: "fc-4-1-033", subtopicId: "4.1.f", kind: "acronym", front: "SPF", back: "Sender Policy Framework: DNS TXT record listing hosts allowed to send for a domain; checks the envelope sender." },
  { ...base, id: "fc-4-1-034", subtopicId: "4.1.f", kind: "acronym", front: "DKIM", back: "DomainKeys Identified Mail: signature over body and headers; public key in DNS at selector._domainkey.domain." },
  { ...base, id: "fc-4-1-035", subtopicId: "4.1.f", kind: "acronym", front: "DMARC", back: "Requires SPF or DKIM to pass AND align with the From domain; sets policy and requests reports." },
  { ...base, id: "fc-4-1-036", subtopicId: "4.1.f", kind: "concept", front: "DMARC policy values", back: "p=none (monitor), p=quarantine (treat as suspicious), p=reject." },
  { ...base, id: "fc-4-1-037", subtopicId: "4.1.f", kind: "concept", front: "DMARC alignment", back: "The domain authenticated by SPF (MAIL FROM) or DKIM (d=) matches the domain in the From header." },
  { ...base, id: "fc-4-1-038", subtopicId: "4.1.f", kind: "concept", front: "Why forwarding breaks SPF but not DKIM", back: "The forwarder's IP isn't in the SPF record; the DKIM signature travels with the unmodified message." },
  { ...base, id: "fc-4-1-039", subtopicId: "4.1.f", kind: "acronym", front: "BIMI", back: "Brand Indicators for Message Identification: sender logo shown on mail passing DMARC at enforcement." },
  { ...base, id: "fc-4-1-040", subtopicId: "4.1.f", kind: "concept", front: "What DMARC doesn't stop", back: "Lookalike domains, display-name tricks, and mail from compromised real accounts." },
  { ...base, id: "fc-4-1-041", subtopicId: "4.1.f", kind: "comparison", front: "Secure vs HttpOnly cookie attributes", back: "Secure: sent only over HTTPS. HttpOnly: not readable by page scripts." },
  { ...base, id: "fc-4-1-042", subtopicId: "4.1.f", kind: "term", front: "Input validation", back: "Accept only expected type, length, format and range; enforce on the server." },
  { ...base, id: "fc-4-1-043", subtopicId: "4.1.f", kind: "term", front: "Static code analysis", back: "Examining source code for flaws without running it; early and fast, with false positives." },
  { ...base, id: "fc-4-1-044", subtopicId: "4.1.f", kind: "term", front: "Secrets scanning", back: "Searching code and repository history for passwords, keys and tokens; leaked secrets must be rotated." },
  { ...base, id: "fc-4-1-045", subtopicId: "4.1.f", kind: "concept", front: "What code signing proves", back: "Who published the code and that it hasn't changed. Not that the code is safe." },
];
