import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.3",
  lessonId: "les-2-3-human-physical-vectors",
  status: "authored" as const,
};

export const FLASHCARDS_2_3_HUMAN_PHYSICAL: Flashcard[] = [
  { ...base, id: "fc-2-3-031", subtopicId: "2.3.k", kind: "term", front: "Watering hole attack", back: "Infecting a website the target group frequently visits so members are compromised when they visit." },
  { ...base, id: "fc-2-3-032", subtopicId: "2.3.k", kind: "term", front: "Impersonation", back: "Pretending to be a trusted person (executive, IT, contractor) to gain access or information." },
  { ...base, id: "fc-2-3-033", subtopicId: "2.3.k", kind: "concept", front: "Two weaknesses of biometrics", back: "They are not secret, and they cannot be changed if compromised." },
  { ...base, id: "fc-2-3-034", subtopicId: "2.3.k", kind: "process", front: "Visitor controls", back: "Sign-in, ID check, dated visible badge, escort beyond reception, badge return." },
  { ...base, id: "fc-2-3-035", subtopicId: "2.3.l", kind: "concept", front: "Three common IoT weaknesses", back: "Default or hardcoded credentials, rare firmware updates, no monitoring." },
  { ...base, id: "fc-2-3-036", subtopicId: "2.3.l", kind: "concept", front: "IoT examples in SY0-801", back: "Cameras, sensors, printers." },
  { ...base, id: "fc-2-3-037", subtopicId: "2.3.m", kind: "acronym", front: "OT (acronym)", back: "Operational technology: programmable systems that interact with the physical environment." },
  { ...base, id: "fc-2-3-038", subtopicId: "2.3.m", kind: "acronym", front: "PLC", back: "Programmable logic controller: directly controls machinery or processes." },
  { ...base, id: "fc-2-3-039", subtopicId: "2.3.m", kind: "acronym", front: "SCADA", back: "Supervisory control and data acquisition: monitors and controls distributed industrial processes." },
  { ...base, id: "fc-2-3-040", subtopicId: "2.3.m", kind: "comparison", front: "IoT vs OT", back: "IoT: connected everyday devices. OT: controls physical processes, where safety comes first." },
  { ...base, id: "fc-2-3-041", subtopicId: "2.3.n", kind: "term", front: "Access vestibule", back: "Interlocking doors letting one person through at a time; stops tailgating (formerly mantrap)." },
  { ...base, id: "fc-2-3-042", subtopicId: "2.3.n", kind: "concept", front: "Weakness of lock and key", back: "Keys can be copied or lost unnoticed and locks picked; no audit trail." },
  { ...base, id: "fc-2-3-043", subtopicId: "2.3.o", kind: "acronym", front: "NFC", back: "Near-field communication: contactless, close-proximity radio based on RFID." },
  { ...base, id: "fc-2-3-044", subtopicId: "2.3.o", kind: "concept", front: "Three things attackers do with RF signals", back: "Intercept, replay, jam." },
  { ...base, id: "fc-2-3-045", subtopicId: "2.3.o", kind: "concept", front: "Basic Bluetooth hardening", back: "Disable discoverable mode, require authenticated pairing, patch Bluetooth stacks." },
];
