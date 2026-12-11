import type { Flashcard } from "@/lib/content/schemas";

const ai = {
  examVersion: "SY0-801" as const,
  objectiveId: "2.6",
  lessonId: "les-2-6-ai-threats",
  status: "authored" as const,
};
const surf = { ...ai, objectiveId: "2.4" };

export const FLASHCARDS_2_6: Flashcard[] = [
  { ...ai, id: "fc-2-6-001", subtopicId: "2.6.a", kind: "term", front: "Prompt injection", back: "Exploiting the mix of untrusted input with higher-trust instructions so the model follows the attacker." },
  { ...ai, id: "fc-2-6-002", subtopicId: "2.6.a", kind: "comparison", front: "Direct vs indirect prompt injection", back: "Direct: typed by the user. Indirect: hidden in content the model reads (web page, email, file)." },
  { ...ai, id: "fc-2-6-003", subtopicId: "2.6.a", kind: "term", front: "Jailbreaking (AI)", back: "Prompts that get a model to bypass its safety rules." },
  { ...ai, id: "fc-2-6-004", subtopicId: "2.6.a", kind: "comparison", front: "Poisoning vs evasion", back: "Poisoning: corrupt training data or the model (before). Evasion: crafted inputs fool a trained model (after)." },
  { ...ai, id: "fc-2-6-005", subtopicId: "2.6.a", kind: "term", front: "Model manipulation", back: "Directly altering a model or its parameters, e.g. tampering with weights." },
  { ...ai, id: "fc-2-6-006", subtopicId: "2.6.a", kind: "concept", front: "Controls for AI agents that can run code", back: "Sandbox, least-privilege tools, human approval for risky actions, treat inputs as untrusted." },
  { ...ai, id: "fc-2-6-007", subtopicId: "2.6.b", kind: "term", front: "Hallucination", back: "Fluent, confident AI output that is false or fabricated." },
  { ...ai, id: "fc-2-6-008", subtopicId: "2.6.b", kind: "comparison", front: "Explainability vs interpretability (NIST AI RMF)", back: "Explainability: how the output was produced. Interpretability: what it means for its purpose." },
  { ...ai, id: "fc-2-6-009", subtopicId: "2.6.b", kind: "concept", front: "NIST AI RMF trustworthy characteristics", back: "Valid and reliable; safe; secure and resilient; accountable and transparent; explainable and interpretable; privacy-enhanced; fair with harmful bias managed." },
  { ...ai, id: "fc-2-6-010", subtopicId: "2.6.b", kind: "concept", front: "AI output and data risks in SY0-801", back: "Data loss, bias, explainability, hallucinations, privacy, ethical considerations." },
  { ...surf, id: "fc-2-4-016", subtopicId: "2.4.d", kind: "term", front: "Shadow IT", back: "Systems or services used for work without IT's knowledge or approval." },
  { ...surf, id: "fc-2-4-017", subtopicId: "2.4.d", kind: "term", front: "Rogue device", back: "An unauthorized device connected to the network, such as a personal access point." },
  { ...surf, id: "fc-2-4-018", subtopicId: "2.4.d", kind: "concept", front: "Fix for stale credentials", back: "Automated joiner-mover-leaver deprovisioning, access reviews, credential expiry and rotation." },
  { ...surf, id: "fc-2-4-019", subtopicId: "2.4.e", kind: "comparison", front: "Sideloading vs jailbreaking", back: "Sideloading: installing apps from outside the official store. Jailbreaking/rooting: removing the OS's restrictions." },
  { ...surf, id: "fc-2-4-020", subtopicId: "2.4.e", kind: "concept", front: "Why low-power wireless devices are weak", back: "Limited processing for encryption, weak pairing, rare updates." },
];
