import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "5.6",
  lessonId: "les-5-6-awareness",
  status: "authored" as const,
};

export const FLASHCARDS_5_6_AWARENESS: Flashcard[] = [
  { ...base, id: "fc-5-6-001", subtopicId: "5.6.a", kind: "comparison", front: "Initial vs ongoing training", back: "Initial (onboarding): once, when a person joins, before or as soon as they get access. Ongoing: regular refreshers and reminders for everyone." },
  { ...base, id: "fc-5-6-002", subtopicId: "5.6.a", kind: "comparison", front: "Targeted vs corrective training", back: "Targeted: for a group at risk because of its role, before anything goes wrong. Corrective: for an individual, after a mistake or repeated failures." },
  { ...base, id: "fc-5-6-003", subtopicId: "5.6.a", kind: "acronym", front: "LMS", back: "Learning management system: assigns courses, tracks completions and scores, sends reminders, and provides the records auditors ask for." },
  { ...base, id: "fc-5-6-004", subtopicId: "5.6.a", kind: "term", front: "Self-service portal (training)", back: "Where staff find guidance and tools for themselves when they need them, such as how to report a message or set up MFA." },
  { ...base, id: "fc-5-6-005", subtopicId: "5.6.a", kind: "comparison", front: "One-to-one vs one-to-many training", back: "One-to-one: a trainer with one person; costly, used for sensitive roles and corrective coaching. One-to-many: one presenter, a whole audience." },
  { ...base, id: "fc-5-6-006", subtopicId: "5.6.b", kind: "comparison", front: "Click rate vs reporting rate", back: "Click rate: share of recipients who fell for a simulated phish. Reporting rate: share who reported it. A rising reporting rate is the better sign." },
  { ...base, id: "fc-5-6-007", subtopicId: "5.6.b", kind: "concept", front: "Why is completion rate a weak awareness metric?", back: "It shows that people attended, not that they behave differently. Measure behaviour: simulation responses, reports and staff-caused incidents." },
  { ...base, id: "fc-5-6-008", subtopicId: "5.6.b", kind: "term", front: "Personnel behavior risk scoring", back: "Combining signals about a person (simulation results, overdue training, violations, role exposure) into a score that directs training. Support, not punishment." },
  { ...base, id: "fc-5-6-009", subtopicId: "5.6.b", kind: "term", front: "Managerial report (awareness)", back: "Regular status for leadership: trends in metrics, differences between departments, incidents and next steps. It does not name individuals." },
  { ...base, id: "fc-5-6-010", subtopicId: "5.6.b", kind: "concept", front: "Why record the difficulty of each phishing simulation?", back: "Harder emails draw more clicks. Click rates are only comparable between emails of similar difficulty, so the rating travels with the result." },
  { ...base, id: "fc-5-6-011", subtopicId: "5.6.c", kind: "scenario", front: "An email says a supplier's bank details have changed. What do you do?", back: "Treat it as possible business email compromise. Verify by phoning a number already on file, never one from the message, before paying." },
  { ...base, id: "fc-5-6-012", subtopicId: "5.6.c", kind: "scenario", front: "You find a USB stick in the car park. What do you do?", back: "Do not plug it in anywhere. Hand it to IT or security. It may carry malware or act as a keyboard that types commands." },
  { ...base, id: "fc-5-6-013", subtopicId: "5.6.c", kind: "comparison", front: "Situational awareness vs operational security", back: "Situational awareness: noticing threats around you, such as tailgating. Operational security: not giving away information an adversary could use." },
  { ...base, id: "fc-5-6-014", subtopicId: "5.6.c", kind: "concept", front: "Remote work security habits", back: "Follow the telework policy, secure home Wi-Fi (WPA2 or WPA3), use the VPN, lock and update devices, keep work equipment for work, report problems." },
  { ...base, id: "fc-5-6-015", subtopicId: "5.6.c", kind: "term", front: "Emerging security topics (training)", back: "New risks the regular course has not caught up with, such as AI-generated voices in scam calls and safe use of AI tools. Delivered as short updates." },
];
