import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.2",
  lessonId: "les-2-2-threat-actors",
  status: "authored" as const,
};

export const FLASHCARDS_2_2: Flashcard[] = [
  { ...base, id: "fc-2-2-001", subtopicId: "2.2.a", kind: "term", front: "Unskilled attacker", back: "Uses tools and exploits written by others; low skill and resources; often curiosity or notoriety." },
  { ...base, id: "fc-2-2-002", subtopicId: "2.2.a", kind: "term", front: "Hacktivist", back: "Attacks to promote a cause; defacement, DDoS and leaks; ideological or political motive." },
  { ...base, id: "fc-2-2-003", subtopicId: "2.2.a", kind: "term", front: "Organized crime / crime syndicate", back: "Businesslike, well-funded criminal group; ransomware, fraud, data theft; financial and extortion motives." },
  { ...base, id: "fc-2-2-004", subtopicId: "2.2.a", kind: "term", front: "State-sponsored actor", back: "Government-backed; highest resources and sophistication; patient and stealthy; espionage, influence, disruption." },
  { ...base, id: "fc-2-2-005", subtopicId: "2.2.a", kind: "term", front: "Insider (CISA)", back: "Any person who has or had authorized access to or knowledge of an organization's resources." },
  { ...base, id: "fc-2-2-006", subtopicId: "2.2.a", kind: "comparison", front: "Negligent vs accidental insider (CISA)", back: "Negligent: exposes the organization through carelessness. Accidental: mistakenly causes an unintended risk." },
  { ...base, id: "fc-2-2-007", subtopicId: "2.2.a", kind: "term", front: "Collusive insider threat", back: "One or more insiders working with an external threat actor to compromise the organization." },
  { ...base, id: "fc-2-2-008", subtopicId: "2.2.a", kind: "comparison", front: "Hacktivist vs terrorist", back: "Both ideological; hacktivists pressure or embarrass (leaks, defacement), terrorists aim to cause fear or harm." },
  { ...base, id: "fc-2-2-009", subtopicId: "2.2.a", kind: "comparison", front: "Organized crime vs nation-state", back: "Both capable; crime wants money fast, nation-states want intelligence or influence and stay hidden long-term." },
  { ...base, id: "fc-2-2-010", subtopicId: "2.2.a", kind: "term", front: "Competitor (threat actor)", back: "A rival organization seeking advantage, usually by stealing intellectual property or disrupting service." },
  { ...base, id: "fc-2-2-011", subtopicId: "2.2.b", kind: "comparison", front: "Extortion vs financial motive", back: "Extortion forces payment by threatening harm; financial gain can also come quietly, e.g. selling stolen data." },
  { ...base, id: "fc-2-2-012", subtopicId: "2.2.b", kind: "scenario", front: "Fired admin deletes backups with an account never disabled. Motive?", back: "Revenge, by a malicious insider; the control gap is offboarding/deprovisioning." },
  { ...base, id: "fc-2-2-013", subtopicId: "2.2.b", kind: "scenario", front: "Months of silent data collection, custom malware, no demand. Actor and motive?", back: "State-sponsored actor; espionage." },
  { ...base, id: "fc-2-2-014", subtopicId: "2.2.c", kind: "concept", front: "Three attributes of threat actors (SY0-801)", back: "Internal/external; resources/funding; level of sophistication/capability." },
  { ...base, id: "fc-2-2-015", subtopicId: "2.2.c", kind: "concept", front: "Basis for adversarial likelihood (NIST SP 800-30 Rev. 1)", back: "The adversary's capability, intent and targeting." },
];
