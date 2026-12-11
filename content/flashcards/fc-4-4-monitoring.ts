import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.4",
  lessonId: "les-4-4-monitoring",
  status: "authored" as const,
};

export const FLASHCARDS_4_4_MONITORING: Flashcard[] = [
  { ...base, id: "fc-4-4-001", subtopicId: "4.4.a", kind: "term", front: "Log aggregation", back: "Collecting logs from many sources into one central place, parsed and normalized into a consistent form." },
  { ...base, id: "fc-4-4-002", subtopicId: "4.4.a", kind: "term", front: "Alert tuning", back: "Adjusting rules, thresholds and exclusions to cut false positives without creating false negatives." },
  { ...base, id: "fc-4-4-003", subtopicId: "4.4.a", kind: "comparison", front: "Log retention vs log preservation", back: "Retention: routine archiving for a set period. Preservation: keeping specific logs longer for an incident or investigation." },
  { ...base, id: "fc-4-4-004", subtopicId: "4.4.a", kind: "concept", front: "Why must logging hosts share a time source?", back: "Without synchronized clocks, events from different sources can't be ordered or correlated." },
  { ...base, id: "fc-4-4-005", subtopicId: "4.4.a", kind: "concept", front: "Monitoring activities in 4.4", back: "Log aggregation, alerting, scanning, reporting, archiving, alert tuning." },
  { ...base, id: "fc-4-4-006", subtopicId: "4.4.b", kind: "acronym", front: "SIEM", back: "Security information and event management: central collection, normalization, correlation, alerting and reporting." },
  { ...base, id: "fc-4-4-007", subtopicId: "4.4.b", kind: "term", front: "Event correlation", back: "Finding relationships between log entries, often from different sources, to reveal one activity." },
  { ...base, id: "fc-4-4-008", subtopicId: "4.4.b", kind: "comparison", front: "Agent-based vs agentless log collection", back: "Agent: software on the host filters and sends logs in near real time. Agentless: nothing installed; logs are pulled or pushed." },
  { ...base, id: "fc-4-4-009", subtopicId: "4.4.b", kind: "comparison", front: "Benchmark vs baseline", back: "Benchmark: published secure configuration guidance. Baseline: your approved configuration, often built from a benchmark." },
  { ...base, id: "fc-4-4-010", subtopicId: "4.4.b", kind: "comparison", front: "SIEM vs orchestration (SOAR)", back: "SIEM collects, correlates and alerts. Orchestration runs the response steps across tools automatically." },
  { ...base, id: "fc-4-4-011", subtopicId: "4.4.c", kind: "port", front: "Syslog ports", back: "UDP 514 (classic, unencrypted). TCP 6514 for syslog over TLS." },
  { ...base, id: "fc-4-4-012", subtopicId: "4.4.c", kind: "concept", front: "Syslog severity levels", back: "0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug. Lower is worse." },
  { ...base, id: "fc-4-4-013", subtopicId: "4.4.c", kind: "port", front: "SNMP ports and secure version", back: "UDP 161 for queries, UDP 162 for traps. SNMPv3 adds authentication and encryption; v1/v2c use plain-text community strings." },
  { ...base, id: "fc-4-4-014", subtopicId: "4.4.c", kind: "comparison", front: "NetFlow vs packet capture", back: "NetFlow: metadata (who, when, ports, volume), cheap to keep. Packet capture: full contents, large." },
  { ...base, id: "fc-4-4-015", subtopicId: "4.4.c", kind: "acronym", front: "SCAP", back: "Security Content Automation Protocol: standard formats for automated configuration and vulnerability checks and their results." },
];
