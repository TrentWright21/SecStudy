import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "5.4",
  lessonId: "les-5-4-compliance-privacy",
  status: "authored" as const,
};

export const FLASHCARDS_5_4_COMPLIANCE_PRIVACY: Flashcard[] = [
  { ...base, id: "fc-5-4-001", subtopicId: "5.4.a", kind: "comparison", front: "Attestation vs acknowledgement", back: "Attestation: a formal, signed statement that requirements were met; the signer answers for it. Acknowledgement: a person confirms they read and understood a policy or training." },
  { ...base, id: "fc-5-4-002", subtopicId: "5.4.a", kind: "acronym", front: "AML/CTF", back: "Anti-money laundering and counter-terrorist financing: customer identity checks, transaction monitoring, reporting suspicious activity, record keeping. Also written AML/CFT." },
  { ...base, id: "fc-5-4-003", subtopicId: "5.4.a", kind: "term", front: "Anti-bribery training", back: "Covers laws against giving something of value to gain an improper advantage: gifts and hospitality, agents acting for the company, and how to report a concern." },
  { ...base, id: "fc-5-4-004", subtopicId: "5.4.a", kind: "concept", front: "Compliance monitoring", back: "How the organization checks that rules are followed: training completion records, spot checks, automated controls such as DLP, internal compliance reviews, outside audits." },
  { ...base, id: "fc-5-4-005", subtopicId: "5.4.b", kind: "concept", front: "Six consequences of non-compliance", back: "Reputational damage, financial, legal, contractual, sanctions, loss of license. One failure usually brings several at once." },
  { ...base, id: "fc-5-4-006", subtopicId: "5.4.b", kind: "term", front: "Sanctions (two senses)", back: "1) A penalty or restriction an authority imposes for breaking a rule. 2) Government restrictions on dealing with named countries, organizations or people." },
  { ...base, id: "fc-5-4-007", subtopicId: "5.4.c", kind: "term", front: "Right to be forgotten", back: "The right to have personal data erased when no lawful reason to keep it remains. Exceptions: a legal duty to keep the record, or legal claims." },
  { ...base, id: "fc-5-4-008", subtopicId: "5.4.c", kind: "term", front: "Data correction", back: "The right to have inaccurate personal data put right without undue delay, and incomplete data completed. Recipients of the data are told." },
  { ...base, id: "fc-5-4-009", subtopicId: "5.4.c", kind: "comparison", front: "Processing restriction vs processing prevention", back: "Restriction: the data is kept but frozen while a question is settled. Prevention (the right to object): one use of it, such as marketing, stops." },
  { ...base, id: "fc-5-4-010", subtopicId: "5.4.c", kind: "comparison", front: "Opt-in vs opt-out", back: "Opt-in: nothing happens until the person actively agrees. Opt-out: processing happens by default until the person refuses." },
  { ...base, id: "fc-5-4-011", subtopicId: "5.4.c", kind: "scenario", front: "A processor receives a privacy request from an individual. What now?", back: "Pass it to the controller, which decides the purposes and means of processing and must answer. The processor assists and acts on the controller's instructions." },
  { ...base, id: "fc-5-4-012", subtopicId: "5.4.c", kind: "concept", front: "Ownership of personal data", back: "Personal data stays tied to the person it describes, who keeps rights over it. The organization holds it with duties, more like a custodian than an owner." },
  { ...base, id: "fc-5-4-013", subtopicId: "5.4.d", kind: "term", front: "Legal hold", back: "Preserving information that may be relevant to litigation that is pending, threatened or reasonably anticipated. Routine deletion stops until counsel releases it." },
  { ...base, id: "fc-5-4-014", subtopicId: "5.4.d", kind: "term", front: "Legal order", back: "An instruction with legal force, such as a subpoena, court order or warrant. Send it to legal counsel; provide exactly what it requires and keep a record." },
  { ...base, id: "fc-5-4-015", subtopicId: "5.4.d", kind: "concept", front: "Legal hold, retention law, deletion request: which wins?", back: "The hold first, then a legal duty to keep the record, then the deletion request or the retention schedule." },
];
