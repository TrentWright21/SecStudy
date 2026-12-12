import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "5.3",
  lessonId: "les-5-3-third-party",
  status: "authored" as const,
};

export const FLASHCARDS_5_3_THIRD_PARTY: Flashcard[] = [
  { ...base, id: "fc-5-3-001", subtopicId: "5.3.a", kind: "comparison", front: "RFI vs RFP", back: "RFI: gathers information before any solicitation; nobody bids. RFP: asks for a complete solution, judged on approach, experience and price." },
  { ...base, id: "fc-5-3-002", subtopicId: "5.3.a", kind: "comparison", front: "RFQ vs RFP", back: "RFQ: the requirement is already defined and only the price is asked. RFP: the supplier proposes how to solve the problem." },
  { ...base, id: "fc-5-3-003", subtopicId: "5.3.a", kind: "term", front: "Expression of interest (EOI)", back: "First stage of a two-stage purchase: asks who is interested and capable so a shortlist can be drawn up. It awards no work." },
  { ...base, id: "fc-5-3-004", subtopicId: "5.3.a", kind: "term", front: "Due diligence (vendors)", back: "Investigating a vendor before signing: security practices and certifications, finances, incident history, data location and its own suppliers." },
  { ...base, id: "fc-5-3-005", subtopicId: "5.3.a", kind: "term", front: "Conflict of interest", back: "A personal or commercial interest that could bias a vendor decision, such as a relative working for a bidder. Declare it and step back." },
  { ...base, id: "fc-5-3-006", subtopicId: "5.3.b", kind: "comparison", front: "SLA vs SLO", back: "SLO: a target for a measured level of service. SLA: an agreement containing such targets plus consequences for missing them." },
  { ...base, id: "fc-5-3-007", subtopicId: "5.3.b", kind: "comparison", front: "MOU vs MOA", back: "MOU: a statement of intent to work together, with no expectation of payment. MOA: specific responsibilities, most often including financial ones." },
  { ...base, id: "fc-5-3-008", subtopicId: "5.3.b", kind: "comparison", front: "MSA vs SOW", back: "MSA: the legal and business terms for the whole relationship, negotiated once. SOW: scope, deliverables, dates and price for one job under it." },
  { ...base, id: "fc-5-3-009", subtopicId: "5.3.b", kind: "acronym", front: "NDA", back: "Non-disclosure agreement: sets out information the signatories will not release. Signed before anything sensitive is shared." },
  { ...base, id: "fc-5-3-010", subtopicId: "5.3.c", kind: "term", front: "Right-to-audit clause", back: "A contract term letting the customer, or its auditor, inspect the vendor's controls and records. Negotiate it before signing." },
  { ...base, id: "fc-5-3-011", subtopicId: "5.3.c", kind: "term", front: "Vendor registry", back: "The list of every vendor: service, data and access held, criticality tier, internal owner and review dates. Unlisted vendors go unmanaged." },
  { ...base, id: "fc-5-3-012", subtopicId: "5.3.c", kind: "comparison", front: "SOC 2 Type 1 vs Type 2", back: "Type 1: controls suitably designed at a point in time. Type 2: also operated effectively over a period, so more assurance." },
  { ...base, id: "fc-5-3-013", subtopicId: "5.3.c", kind: "concept", front: "Service-level monitoring", back: "Measuring what the vendor actually delivers against the SLA, with your own figures as well as its reports, and claiming remedies for misses." },
  { ...base, id: "fc-5-3-014", subtopicId: "5.3.d", kind: "term", front: "Vendor lock-in", back: "Dependence on one vendor's proprietary formats or interfaces that makes leaving slow and costly. Agree exit terms and data export up front." },
  { ...base, id: "fc-5-3-015", subtopicId: "5.3.d", kind: "term", front: "Rules of engagement (ROE)", back: "Guidelines and constraints for security testing, agreed before the test, that give the testers authority for the defined activities." },
];
