import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.4",
  lessonId: "les-3-4-resilience",
  status: "authored" as const,
};

export const FLASHCARDS_3_4_RESILIENCE: Flashcard[] = [
  { ...base, id: "fc-3-4-001", subtopicId: "3.4.a", kind: "term", front: "Cold site", back: "Space, power and environmental controls only; cheapest, slowest to recover." },
  { ...base, id: "fc-3-4-002", subtopicId: "3.4.a", kind: "term", front: "Warm site", back: "Partially equipped; needs data restored and setup finished. Middle cost and speed." },
  { ...base, id: "fc-3-4-003", subtopicId: "3.4.a", kind: "term", front: "Hot site", back: "Fully equipped, configured and staffed; fast recovery, high cost." },
  { ...base, id: "fc-3-4-004", subtopicId: "3.4.a", kind: "concept", front: "NIST site choice by impact level", back: "Low: cold site. Moderate: cold or warm. High: hot site." },
  { ...base, id: "fc-3-4-005", subtopicId: "3.4.a", kind: "concept", front: "Platform diversity (3.4)", back: "Vary vendor platform, hardware and virtualization so one flaw or outage doesn't hit everything." },
  { ...base, id: "fc-3-4-006", subtopicId: "3.4.a", kind: "concept", front: "How virtualization helps recovery", back: "Workloads aren't tied to one physical server; they can restart on other hardware or another site." },
  { ...base, id: "fc-3-4-007", subtopicId: "3.4.b", kind: "term", front: "High availability (HA)", back: "Design with redundancy and automatic failover so no single failure causes an outage." },
  { ...base, id: "fc-3-4-008", subtopicId: "3.4.b", kind: "term", front: "Single point of failure", back: "One component whose failure stops the whole service." },
  { ...base, id: "fc-3-4-009", subtopicId: "3.4.b", kind: "comparison", front: "Load balancing vs clustering", back: "Load balancing: spreads requests across servers. Clustering: nodes act as one system with failover." },
  { ...base, id: "fc-3-4-010", subtopicId: "3.4.b", kind: "term", front: "Autoscaling", back: "Automatically adds or removes capacity to match demand." },
  { ...base, id: "fc-3-4-011", subtopicId: "3.4.b", kind: "comparison", front: "UPS vs generator", back: "UPS: minutes of battery, instant. Generator: hours or days, after startup." },
  { ...base, id: "fc-3-4-012", subtopicId: "3.4.b", kind: "term", front: "Surge protector", back: "Protects equipment from voltage spikes; provides no backup power." },
  { ...base, id: "fc-3-4-013", subtopicId: "3.4.b", kind: "term", front: "Redundant power supply", back: "Two or more power supplies in one device, ideally on separate circuits." },
  { ...base, id: "fc-3-4-014", subtopicId: "3.4.b", kind: "acronym", front: "RAID", back: "Redundant array of independent disks: survives disk failure. Not a backup." },
  { ...base, id: "fc-3-4-015", subtopicId: "3.4.b", kind: "comparison", front: "Redundancy vs backup", back: "Redundancy keeps service running through failure; backup restores data to an earlier point." },
];
