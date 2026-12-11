import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.1",
  lessonId: "les-3-1-cloud",
  status: "authored" as const,
};

export const FLASHCARDS_3_1_CLOUD: Flashcard[] = [
  { ...base, id: "fc-3-1-001", subtopicId: "3.1.a", kind: "concept", front: "NIST's five essential cloud characteristics", back: "On-demand self-service, broad network access, resource pooling, rapid elasticity, measured service." },
  { ...base, id: "fc-3-1-002", subtopicId: "3.1.a", kind: "acronym", front: "IaaS", back: "Infrastructure as a service: customer manages OS, storage and apps; provider manages hardware and virtualization." },
  { ...base, id: "fc-3-1-003", subtopicId: "3.1.a", kind: "acronym", front: "PaaS", back: "Platform as a service: customer deploys and secures its apps; provider manages OS and platform." },
  { ...base, id: "fc-3-1-004", subtopicId: "3.1.a", kind: "acronym", front: "SaaS", back: "Software as a service: provider runs the app; customer configures it, manages access and data." },
  { ...base, id: "fc-3-1-005", subtopicId: "3.1.a", kind: "concept", front: "Always the customer's responsibility (any model)", back: "Data, endpoints, accounts and access control policies." },
  { ...base, id: "fc-3-1-006", subtopicId: "3.1.a", kind: "term", front: "Public cloud", back: "Provisioned for open use by the general public on the provider's premises." },
  { ...base, id: "fc-3-1-007", subtopicId: "3.1.a", kind: "term", front: "Private cloud", back: "Provisioned for exclusive use by one organization, on or off premises." },
  { ...base, id: "fc-3-1-008", subtopicId: "3.1.a", kind: "term", front: "Community cloud", back: "Exclusive use by a community of organizations with shared concerns." },
  { ...base, id: "fc-3-1-009", subtopicId: "3.1.a", kind: "term", front: "Hybrid cloud", back: "Two or more distinct clouds bound together for data and application portability." },
  { ...base, id: "fc-3-1-010", subtopicId: "3.1.a", kind: "comparison", front: "Hybrid vs multicloud", back: "Hybrid: different deployment types joined. Multicloud: several providers." },
  { ...base, id: "fc-3-1-011", subtopicId: "3.1.a", kind: "term", front: "Serverless", back: "Code runs on demand on provider-managed infrastructure; no servers for the customer to manage." },
  { ...base, id: "fc-3-1-012", subtopicId: "3.1.a", kind: "concept", front: "Key serverless security concerns", back: "Least-privilege function permissions, untrusted event inputs, secrets, dependencies, logging." },
  { ...base, id: "fc-3-1-013", subtopicId: "3.1.a", kind: "acronym", front: "IaC", back: "Infrastructure as code: infrastructure defined in version-controlled files and deployed automatically." },
  { ...base, id: "fc-3-1-014", subtopicId: "3.1.a", kind: "concept", front: "IaC risks and controls", back: "Bad templates spread and secrets leak; scan templates, review changes, detect drift." },
  { ...base, id: "fc-3-1-015", subtopicId: "3.1.a", kind: "concept", front: "Main multicloud security challenge", back: "Keeping identity, policy and monitoring consistent across different providers." },
];
