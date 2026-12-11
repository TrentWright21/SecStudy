import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.1",
  lessonId: "les-4-1-endpoint-network-defenses",
  status: "authored" as const,
};

export const FLASHCARDS_4_1_ENDPOINT_NETWORK: Flashcard[] = [
  { ...base, id: "fc-4-1-016", subtopicId: "4.1.c", kind: "acronym", front: "EDR", back: "Endpoint detection and response: records endpoint activity, detects behavior, supports investigation and host isolation." },
  { ...base, id: "fc-4-1-017", subtopicId: "4.1.c", kind: "acronym", front: "XDR", back: "Extended detection and response: correlates endpoints, network, email, identity and cloud." },
  { ...base, id: "fc-4-1-018", subtopicId: "4.1.c", kind: "comparison", front: "Antivirus vs EDR", back: "AV: known malware by signature. EDR: behavior, recording, investigation, response." },
  { ...base, id: "fc-4-1-019", subtopicId: "4.1.c", kind: "acronym", front: "MDM", back: "Mobile device management: enforce passcode, encryption and app rules; remote lock and wipe." },
  { ...base, id: "fc-4-1-020", subtopicId: "4.1.c", kind: "concept", front: "Why allow lists beat block lists", back: "Allow list = deny all, permit by exception; block lists only stop what's already known to be bad." },
  { ...base, id: "fc-4-1-021", subtopicId: "4.1.c", kind: "term", front: "Group Policy", back: "Central push of security settings to Windows domain computers and users; enforces baselines at scale." },
  { ...base, id: "fc-4-1-022", subtopicId: "4.1.c", kind: "term", front: "SELinux", back: "Linux kernel mandatory access control: labels and policy confine processes, even root." },
  { ...base, id: "fc-4-1-023", subtopicId: "4.1.d", kind: "comparison", front: "NIDS vs HIDS vs WIPS", back: "NIDS: network traffic. HIDS: one host's logs, processes, files. WIPS: wireless traffic, rogue APs." },
  { ...base, id: "fc-4-1-024", subtopicId: "4.1.d", kind: "comparison", front: "Signature-based vs anomaly-based detection", back: "Signature: known threats only. Anomaly: can find unknown threats, more false positives." },
  { ...base, id: "fc-4-1-025", subtopicId: "4.1.d", kind: "comparison", front: "False positive vs false negative", back: "False positive: benign flagged as malicious. False negative: malicious missed." },
  { ...base, id: "fc-4-1-026", subtopicId: "4.1.d", kind: "concept", front: "How firewall rules are evaluated", back: "Top to bottom, first match wins, implicit deny at the end." },
  { ...base, id: "fc-4-1-027", subtopicId: "4.1.d", kind: "comparison", front: "Layer 4 vs Layer 7 firewall", back: "Layer 4: addresses, ports, connection state. Layer 7: understands application content." },
  { ...base, id: "fc-4-1-028", subtopicId: "4.1.d", kind: "acronym", front: "WAF", back: "Web application firewall: Layer 7 filter in front of web apps; blocks SQL injection, XSS." },
  { ...base, id: "fc-4-1-029", subtopicId: "4.1.d", kind: "acronym", front: "UTM", back: "Unified threat management: firewall, IPS, anti-malware, filtering and VPN in one box. Single point of failure." },
  { ...base, id: "fc-4-1-030", subtopicId: "4.1.d", kind: "concept", front: "802.1X roles", back: "Supplicant (device), authenticator (switch or access point), authentication server (often RADIUS)." },
];
