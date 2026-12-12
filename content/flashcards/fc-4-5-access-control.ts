import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.5",
  lessonId: "les-4-5-access-control",
  status: "authored" as const,
};

export const FLASHCARDS_4_5_ACCESS_CONTROL: Flashcard[] = [
  { ...base, id: "fc-4-5-016", subtopicId: "4.5.c", kind: "concept", front: "What makes authentication multifactor?", back: "Two or more different factor types: something you know, have or are. Two of the same type (password + PIN) is still one factor." },
  { ...base, id: "fc-4-5-017", subtopicId: "4.5.c", kind: "comparison", front: "Hard token vs soft token", back: "Hard: a dedicated physical device (key fob, smart card, security key). Soft: an authenticator app on a phone or computer." },
  { ...base, id: "fc-4-5-018", subtopicId: "4.5.c", kind: "comparison", front: "HOTP vs TOTP", back: "HOTP: one-time code from a counter, valid until used. TOTP: code from the current time, default 30-second step, then it expires." },
  { ...base, id: "fc-4-5-019", subtopicId: "4.5.c", kind: "term", front: "Backup code", back: "A single-use recovery code issued in advance for signing in when the usual second factor is lost. Store offline or in a password manager." },
  { ...base, id: "fc-4-5-020", subtopicId: "4.5.c", kind: "concept", front: "Why isn't an OTP phishing-resistant?", back: "The user can type it into a fake page, which relays it to the real site in seconds. Passkeys and security keys answer only the genuine site." },
  { ...base, id: "fc-4-5-021", subtopicId: "4.5.d", kind: "term", front: "Role-based access control (RBAC)", back: "Permissions are assigned to roles and users are assigned to roles, so access follows the job." },
  { ...base, id: "fc-4-5-022", subtopicId: "4.5.d", kind: "comparison", front: "Mandatory vs discretionary access control", back: "MAC: central authority, labels and clearances, users can't change it. DAC: the resource's owner decides who gets access." },
  { ...base, id: "fc-4-5-023", subtopicId: "4.5.d", kind: "term", front: "Rule-based access control", back: "Administrator-written rules evaluated for every request regardless of who asks, such as a firewall rule list or router ACL." },
  { ...base, id: "fc-4-5-024", subtopicId: "4.5.d", kind: "term", front: "Just-in-time (JIT) access", back: "No standing privilege: rights are requested for a task, granted for a short time, then removed automatically." },
  { ...base, id: "fc-4-5-025", subtopicId: "4.5.d", kind: "scenario", front: "Contractor accounts work only 07:00 to 18:00 on weekdays. Which access control model?", back: "Time-based access control: the decision depends on the time or day." },
  { ...base, id: "fc-4-5-026", subtopicId: "4.5.e", kind: "term", front: "Access review (recertification)", back: "A periodic check in which managers and system owners confirm or remove each account and permission. Catches permission creep and orphaned accounts." },
  { ...base, id: "fc-4-5-027", subtopicId: "4.5.e", kind: "comparison", front: "Technical vs administrative access policy", back: "Technical (logical): enforced by systems, such as lockout or required MFA. Administrative (business): written rules people follow, such as manager approval." },
  { ...base, id: "fc-4-5-028", subtopicId: "4.5.f", kind: "term", front: "Passkey", back: "A FIDO credential: private key on the user's device, public key at the site, unlocked locally by biometric or PIN. Phishing-resistant." },
  { ...base, id: "fc-4-5-029", subtopicId: "4.5.f", kind: "comparison", front: "Password history vs minimum password age", back: "History blocks reuse of recent passwords. Minimum age stops users changing repeatedly to cycle through the history." },
  { ...base, id: "fc-4-5-030", subtopicId: "4.5.f", kind: "concept", front: "Password rules in NIST SP 800-63B-4", back: "At least 15 characters as a single factor (8 with MFA), accept 64 or more, no composition rules, no routine expiry, blocklist check, change on evidence of compromise." },
];
