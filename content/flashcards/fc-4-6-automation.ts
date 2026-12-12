import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.6",
  lessonId: "les-4-6-automation",
  status: "authored" as const,
};

export const FLASHCARDS_4_6_AUTOMATION: Flashcard[] = [
  { ...base, id: "fc-4-6-001", subtopicId: "4.6.a", kind: "comparison", front: "Automation vs orchestration", back: "Automation: one task done without a person. Orchestration: many automated tasks coordinated across tools into one workflow." },
  { ...base, id: "fc-4-6-002", subtopicId: "4.6.a", kind: "term", front: "Desired state management", back: "Declare how systems should be configured; a tool keeps comparing actual with desired and corrects any difference." },
  { ...base, id: "fc-4-6-003", subtopicId: "4.6.a", kind: "term", front: "Configuration drift", back: "A system's actual configuration moving away from its approved one, through manual changes, mistakes or an attacker." },
  { ...base, id: "fc-4-6-004", subtopicId: "4.6.a", kind: "concept", front: "Five automation use cases in objective 4.6", back: "User provisioning, resource provisioning, desired state management, anomaly detection, ticket management." },
  { ...base, id: "fc-4-6-005", subtopicId: "4.6.a", kind: "scenario", front: "An alert opens a case, attaches logs, assigns an analyst and merges duplicates. Which use case?", back: "Ticket management: the administrative work around an incident is automated so nothing is lost." },
  { ...base, id: "fc-4-6-006", subtopicId: "4.6.b", kind: "term", front: "Guardrail (automation)", back: "A built-in limit, such as a change ceiling, protected list, dry run or approval for high-impact actions, that keeps a mistake small." },
  { ...base, id: "fc-4-6-007", subtopicId: "4.6.b", kind: "concept", front: "Why do process engineering before automating?", back: "Automating a broken or inconsistent process produces broken results faster. Map it, simplify it, document it, then automate." },
  { ...base, id: "fc-4-6-008", subtopicId: "4.6.b", kind: "concept", front: "Process risks of automation", back: "Single point of failure, silent failure, loss of manual skills, powerful automation credentials, and nobody left who can support it." },
  { ...base, id: "fc-4-6-009", subtopicId: "4.6.b", kind: "process", front: "How to deploy a new automation safely", back: "Version control and change management, test outside production, report-only run, small scope first, rollback plan." },
  { ...base, id: "fc-4-6-010", subtopicId: "4.6.b", kind: "concept", front: "Seven considerations for automation in objective 4.6", back: "Guardrails, automation logic, process engineering, complexity, financial, process risks, deployment." },
  { ...base, id: "fc-4-6-011", subtopicId: "4.6.c", kind: "term", front: "Agentic AI", back: "An AI system that plans and takes multi-step actions through tools by itself. Needs least privilege, logging and human approval for high-impact steps." },
  { ...base, id: "fc-4-6-012", subtopicId: "4.6.c", kind: "comparison", front: "Predictive analysis vs AI-augmented baseline", back: "Predictive analysis forecasts what is likely to happen. An AI-augmented baseline learns and updates what normal looks like now." },
  { ...base, id: "fc-4-6-013", subtopicId: "4.6.c", kind: "concept", front: "Outcomes of AI in security operations (objective 4.6)", back: "Efficiency, enforcing baselines, continuous improvement, productivity, reduced downtime, proactivity." },
  { ...base, id: "fc-4-6-014", subtopicId: "4.6.d", kind: "acronym", front: "CI/CD", back: "Continuous integration and continuous delivery or deployment: every change is automatically built, tested, scanned and released through a pipeline." },
  { ...base, id: "fc-4-6-015", subtopicId: "4.6.d", kind: "concept", front: "Key controls for a CI/CD pipeline", back: "Two-person review, least privilege and MFA, short-lived credentials, secrets manager, signed artifacts, scans that block release, audit logs." },
];
