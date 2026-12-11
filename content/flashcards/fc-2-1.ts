import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.1",
  lessonId: "les-2-1-threat-intel-cvss",
  status: "authored" as const,
};

export const FLASHCARDS_2_1: Flashcard[] = [
  { ...base, id: "fc-2-1-001", subtopicId: "2.1.b", kind: "acronym", front: "CVE", back: "Common Vulnerabilities and Exposures" },
  { ...base, id: "fc-2-1-002", subtopicId: "2.1.b", kind: "acronym", front: "CVSS", back: "Common Vulnerability Scoring System" },
  { ...base, id: "fc-2-1-003", subtopicId: "2.1.b", kind: "acronym", front: "CNA (CVE)", back: "CVE Numbering Authority: an organization that assigns CVE IDs within its scope." },
  { ...base, id: "fc-2-1-004", subtopicId: "2.1.b", kind: "acronym", front: "KEV", back: "Known Exploited Vulnerabilities: CISA's catalog of vulnerabilities exploited in the wild." },
  { ...base, id: "fc-2-1-005", subtopicId: "2.1.a", kind: "acronym", front: "ISAC", back: "Information Sharing and Analysis Center: sector-based threat intelligence sharing." },
  { ...base, id: "fc-2-1-006", subtopicId: "2.1.a", kind: "acronym", front: "OSINT", back: "Open-source intelligence: from publicly available sources." },
  { ...base, id: "fc-2-1-007", subtopicId: "2.1.b", kind: "concept", front: "CVSS severity bands", back: "None 0.0, Low 0.1-3.9, Medium 4.0-6.9, High 7.0-8.9, Critical 9.0-10.0." },
  { ...base, id: "fc-2-1-008", subtopicId: "2.1.b", kind: "concept", front: "CVSS v3.1 exploitability metrics", back: "Attack Vector, Attack Complexity, Privileges Required, User Interaction." },
  { ...base, id: "fc-2-1-009", subtopicId: "2.1.b", kind: "concept", front: "Attack Vector values, most to least exploitable", back: "Network, Adjacent, Local, Physical." },
  { ...base, id: "fc-2-1-010", subtopicId: "2.1.b", kind: "concept", front: "CVSS v4.0 metric groups", back: "Base, Threat, Environmental, Supplemental (labels CVSS-B, -BT, -BE, -BTE)." },
  { ...base, id: "fc-2-1-011", subtopicId: "2.1.b", kind: "concept", front: "KEV inclusion criteria", back: "Assigned CVE ID; reliable evidence of active exploitation; clear remediation action." },
  { ...base, id: "fc-2-1-012", subtopicId: "2.1.b", kind: "concept", front: "Prioritization inputs beyond CVSS", back: "Active exploitation (KEV), exposure, asset value, compensating controls." },
  { ...base, id: "fc-2-1-013", subtopicId: "2.1.a", kind: "process", front: "Threat intelligence life cycle", back: "Requirements, collection, processing, analysis, dissemination, feedback." },
  { ...base, id: "fc-2-1-014", subtopicId: "2.1.a", kind: "comparison", front: "IoC vs TTP", back: "IoC: specific artifact (IP, hash, domain), changes fast. TTP: how an actor operates, changes slowly." },
  { ...base, id: "fc-2-1-015", subtopicId: "2.1.b", kind: "term", front: "Zero-day", back: "A vulnerability unknown to the vendor or without an available patch." },
];
