import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.5",
  lessonId: "les-2-5-app-credential-attacks",
  status: "authored" as const,
};

export const FLASHCARDS_2_5_APP_CREDENTIAL: Flashcard[] = [
  { ...base, id: "fc-2-5-031", subtopicId: "2.5.f", kind: "concept", front: "Main defense against SQL injection", back: "Parameterized queries (prepared statements), plus input validation and least-privilege DB accounts." },
  { ...base, id: "fc-2-5-032", subtopicId: "2.5.f", kind: "term", front: "Buffer overflow", back: "Writing past a buffer's boundary, corrupting memory and possibly running attacker code." },
  { ...base, id: "fc-2-5-033", subtopicId: "2.5.f", kind: "concept", front: "Indicator of directory traversal", back: "../ (or encoded versions) in file path parameters." },
  { ...base, id: "fc-2-5-034", subtopicId: "2.5.f", kind: "comparison", front: "CSRF vs SSRF", back: "CSRF: victim's browser sends an unwanted request. SSRF: server sends requests the attacker chooses." },
  { ...base, id: "fc-2-5-035", subtopicId: "2.5.f", kind: "concept", front: "CSRF defenses", back: "Anti-CSRF tokens, SameSite cookies, re-authentication for sensitive actions." },
  { ...base, id: "fc-2-5-036", subtopicId: "2.5.f", kind: "comparison", front: "Vertical vs horizontal privilege escalation", back: "Vertical: user to admin. Horizontal: access to another user's resources at the same level." },
  { ...base, id: "fc-2-5-037", subtopicId: "2.5.f", kind: "concept", front: "Replay defenses", back: "Nonces, timestamps, short-lived tokens bound to the session, encryption." },
  { ...base, id: "fc-2-5-038", subtopicId: "2.5.g", kind: "comparison", front: "Spraying vs brute force", back: "Spraying: few passwords, many accounts. Brute force: many passwords, one account." },
  { ...base, id: "fc-2-5-039", subtopicId: "2.5.g", kind: "term", front: "User enumeration", back: "Discovering valid usernames from differences in responses or timing." },
  { ...base, id: "fc-2-5-040", subtopicId: "2.5.g", kind: "term", front: "MFA fatigue", back: "Spamming push prompts until the user approves; counter with number matching or FIDO2." },
  { ...base, id: "fc-2-5-041", subtopicId: "2.5.g", kind: "concept", front: "Four MFA bypass techniques", back: "MFA fatigue, SIM swapping, real-time phishing proxies, help desk reset social engineering." },
  { ...base, id: "fc-2-5-042", subtopicId: "2.5.g", kind: "term", front: "Pass-the-hash", back: "Authenticating with a captured password hash instead of the password." },
  { ...base, id: "fc-2-5-043", subtopicId: "2.5.g", kind: "comparison", front: "Online vs offline brute force", back: "Online: guesses against the live service (lockouts apply). Offline: against stolen hashes (no lockout; strong hashing matters)." },
  { ...base, id: "fc-2-5-044", subtopicId: "2.5.g", kind: "concept", front: "Log pattern for password spraying", back: "One source, same password, many different users, low rate." },
  { ...base, id: "fc-2-5-045", subtopicId: "2.5.f", kind: "concept", front: "Indicators of SQL injection in logs", back: "Quotes, OR '1'='1', UNION SELECT, comment markers, database error responses." },
];
