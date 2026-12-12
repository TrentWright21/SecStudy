import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "5.2",
  lessonId: "les-5-2-risk-management",
  status: "authored" as const,
};

export const FLASHCARDS_5_2_RISK_MANAGEMENT: Flashcard[] = [
  { ...base, id: "fc-5-2-001", subtopicId: "5.2.c", kind: "formula", front: "SLE formula", back: "Single loss expectancy = asset value × exposure factor. The loss from one occurrence." },
  { ...base, id: "fc-5-2-002", subtopicId: "5.2.c", kind: "formula", front: "ALE formula", back: "Annualized loss expectancy = SLE × ARO. The loss expected per year." },
  { ...base, id: "fc-5-2-003", subtopicId: "5.2.c", kind: "acronym", front: "ARO", back: "Annualized rate of occurrence: how many times a year an event is expected. Once in 10 years = 0.1; four times a year = 4." },
  { ...base, id: "fc-5-2-004", subtopicId: "5.2.c", kind: "term", front: "Exposure factor (EF)", back: "The fraction of an asset's value lost in a single occurrence, from 0 to 1. A quarter destroyed = 0.25." },
  { ...base, id: "fc-5-2-005", subtopicId: "5.2.c", kind: "formula", front: "When is a control worth its cost?", back: "When ALE before − ALE after is greater than the control's yearly cost." },
  { ...base, id: "fc-5-2-006", subtopicId: "5.2.a", kind: "comparison", front: "Qualitative vs quantitative risk analysis", back: "Qualitative: descriptive levels (low, medium, high); quick, but depends on the assessor. Quantitative: money and frequency; supports cost-benefit, but needs data." },
  { ...base, id: "fc-5-2-007", subtopicId: "5.2.a", kind: "concept", front: "The two factors that make up risk", back: "Likelihood (how probable the event is over a period) and impact (how much harm it does). A risk needs both." },
  { ...base, id: "fc-5-2-008", subtopicId: "5.2.a", kind: "term", front: "Risk owner", back: "The one person accountable for a risk: decides its treatment, accepts the residual risk and keeps the entry under review." },
  { ...base, id: "fc-5-2-009", subtopicId: "5.2.b", kind: "term", front: "Risk register", back: "The record of each risk: ID, description, category, likelihood, impact, rating, response, cost, owner and status. Used to communicate risk; reviewed regularly." },
  { ...base, id: "fc-5-2-010", subtopicId: "5.2.b", kind: "concept", front: "The four risk treatments", back: "Mitigate (add controls), transfer (insurance or contract), avoid (stop the activity), accept (documented decision to live with it)." },
  { ...base, id: "fc-5-2-011", subtopicId: "5.2.b", kind: "comparison", front: "Risk transfer vs risk avoidance", back: "Transfer: the activity continues and another party bears some of the cost. Avoid: the activity stops, so the risk no longer exists." },
  { ...base, id: "fc-5-2-012", subtopicId: "5.2.b", kind: "concept", front: "What makes risk acceptance valid?", back: "The risk is inside the appetite, someone with authority decides, the decision is recorded in the register, and it is reviewed." },
  { ...base, id: "fc-5-2-013", subtopicId: "5.2.c", kind: "term", front: "Risk appetite", back: "The amount and type of risk an organization is willing to take in meeting its objectives. Set by the most senior leadership." },
  { ...base, id: "fc-5-2-014", subtopicId: "5.2.c", kind: "comparison", front: "Inherent risk vs residual risk", back: "Inherent: the risk before anything is done about it. Residual: what remains after treatment; it must fit inside the appetite." },
  { ...base, id: "fc-5-2-015", subtopicId: "5.2.c", kind: "comparison", front: "Risk assessment vs business impact analysis", back: "Risk assessment: what could go wrong, how likely, how bad. BIA: what losing each business process would cost over time, whatever the cause." },
];
