import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.5",
  lessonId: "les-2-5-network-social-attacks",
  status: "authored" as const,
};

export const FLASHCARDS_2_5_NETWORK_SOCIAL: Flashcard[] = [
  { ...base, id: "fc-2-5-016", subtopicId: "2.5.b", kind: "comparison", front: "Tailgating vs piggybacking", back: "Both follow someone in; piggybacking happens with the authorized person's knowing help." },
  { ...base, id: "fc-2-5-017", subtopicId: "2.5.b", kind: "term", front: "Skimming", back: "A hidden device on a legitimate reader copies card data." },
  { ...base, id: "fc-2-5-018", subtopicId: "2.5.b", kind: "term", front: "Shoulder surfing", back: "Watching a screen or keypad to capture PINs, passwords or data." },
  { ...base, id: "fc-2-5-019", subtopicId: "2.5.c", kind: "concept", front: "Three DDoS categories (CISA/FBI/MS-ISAC)", back: "Volume-based, protocol-based (layers 3-4), application layer (layer 7)." },
  { ...base, id: "fc-2-5-020", subtopicId: "2.5.c", kind: "term", front: "Protocol downgrade", back: "Forcing a connection to an older, weaker protocol version or cipher." },
  { ...base, id: "fc-2-5-021", subtopicId: "2.5.c", kind: "term", front: "Evil twin", back: "Rogue access point imitating a legitimate SSID." },
  { ...base, id: "fc-2-5-022", subtopicId: "2.5.c", kind: "concept", front: "Control against rogue DHCP servers", back: "DHCP snooping: only trusted switch ports may send DHCP offers." },
  { ...base, id: "fc-2-5-023", subtopicId: "2.5.c", kind: "comparison", front: "Sniffing vs on-path", back: "Sniffing passively reads traffic; on-path relays and can alter it." },
  { ...base, id: "fc-2-5-024", subtopicId: "2.5.c", kind: "term", front: "ARP spoofing", back: "Forged ARP replies linking the attacker's MAC to another IP (often the gateway)." },
  { ...base, id: "fc-2-5-025", subtopicId: "2.5.c", kind: "concept", front: "RFC 5452 defenses against forged DNS answers", back: "Unpredictable query IDs (full 0-65535 range) and unpredictable source ports." },
  { ...base, id: "fc-2-5-026", subtopicId: "2.5.c", kind: "concept", front: "Indicators of DNS cache poisoning", back: "Internal or unexpected IPs for external domains; unusually long TTLs." },
  { ...base, id: "fc-2-5-027", subtopicId: "2.5.d", kind: "comparison", front: "Spear phishing vs whaling", back: "Spear phishing targets specific people; whaling targets senior executives." },
  { ...base, id: "fc-2-5-028", subtopicId: "2.5.d", kind: "term", front: "Vishing", back: "Voice-call social engineering, often with spoofed caller ID." },
  { ...base, id: "fc-2-5-029", subtopicId: "2.5.d", kind: "concept", front: "Deepfake threats to organizations (NSA/FBI/CISA)", back: "Executive impersonation, financial fraud, gaining access with fake identities." },
  { ...base, id: "fc-2-5-030", subtopicId: "2.5.d", kind: "concept", front: "Core control against social engineering", back: "Out-of-band verification through a separate, known channel." },
];
