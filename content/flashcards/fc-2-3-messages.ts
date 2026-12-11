import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.3",
  lessonId: "les-2-3-message-vectors",
  status: "authored" as const,
};

export const FLASHCARDS_2_3_MESSAGES: Flashcard[] = [
  { ...base, id: "fc-2-3-001", subtopicId: "2.3.a", kind: "acronym", front: "APT", back: "Advanced persistent threat: sophisticated, well-resourced, multi-vector, long-term adversary." },
  { ...base, id: "fc-2-3-002", subtopicId: "2.3.b", kind: "acronym", front: "RCS", back: "Rich Communication Services: carrier messaging with branding, images and buttons." },
  { ...base, id: "fc-2-3-003", subtopicId: "2.3.b", kind: "acronym", front: "BEC", back: "Business email compromise: a real or spoofed business account used to request payments or data." },
  { ...base, id: "fc-2-3-004", subtopicId: "2.3.b", kind: "term", front: "Threat vector", back: "The path or method an attacker uses to reach a target." },
  { ...base, id: "fc-2-3-005", subtopicId: "2.3.b", kind: "term", front: "Smishing", back: "Phishing by SMS text message." },
  { ...base, id: "fc-2-3-006", subtopicId: "2.3.c", kind: "term", front: "Quishing", back: "Phishing with QR codes that hide a malicious destination." },
  { ...base, id: "fc-2-3-007", subtopicId: "2.3.c", kind: "term", front: "Tracking pixel", back: "A tiny embedded image that tells the sender a message was opened." },
  { ...base, id: "fc-2-3-008", subtopicId: "2.3.c", kind: "concept", front: "Fake CAPTCHA warning sign", back: "Any 'verify you are human' step that asks you to run or paste something. Real CAPTCHAs never do." },
  { ...base, id: "fc-2-3-009", subtopicId: "2.3.d", kind: "concept", front: "Main control against macro attachments", back: "Block macros by default, especially in files from the internet." },
  { ...base, id: "fc-2-3-010", subtopicId: "2.3.d", kind: "concept", front: "Why RTF and PDF attachments are risky", back: "They can carry embedded objects, links or exploits for reader vulnerabilities, even without macros." },
  { ...base, id: "fc-2-3-011", subtopicId: "2.3.d", kind: "term", front: "Attachment sandboxing", back: "Opening files in an isolated environment to watch their behavior before delivery." },
  { ...base, id: "fc-2-3-012", subtopicId: "2.3.b", kind: "concept", front: "Two goals of phishing (CISA/NSA/FBI)", back: "Steal login credentials for initial access; deploy malware for follow-on activity." },
  { ...base, id: "fc-2-3-013", subtopicId: "2.3.b", kind: "concept", front: "Email controls against spoofed senders", back: "SPF, DKIM and DMARC, with DMARC set to reject." },
  { ...base, id: "fc-2-3-014", subtopicId: "2.3.b", kind: "process", front: "SURR check for any message", back: "Sender, Urgency, Request, Route: unexpected sender, pressure, unusual ask, bypassing normal process." },
  { ...base, id: "fc-2-3-015", subtopicId: "2.3.b", kind: "scenario", front: "Chat invite from an external workspace named like a partner shares a 'brief'. Risk and control?", back: "Collaboration-tool phishing; restrict or flag external tenants and verify through a known channel." },
];
