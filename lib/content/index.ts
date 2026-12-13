/**
 * Content registry: the single place the app reads educational content from.
 * Adding a lesson/question/flashcard module means importing it here.
 */
import { SY0_801 } from "@/content/objectives/sy0-801";
import { PREREQUISITES } from "@/content/objectives/prerequisites";
import { CURRICULUM_SY0_801 } from "@/content/curriculum/plan";
import { LES_0_1_NETWORKING_FOUNDATIONS } from "@/content/lessons/les-0-1-networking-foundations";
import { QUESTIONS_0_1_NETWORKING } from "@/content/questions/q-0-1-networking-foundations";
import { FLASHCARDS_0_1_NETWORKING } from "@/content/flashcards/fc-0-1-networking-foundations";
import { LES_1_1_CIA_AAA } from "@/content/lessons/les-1-1-cia-aaa";
import { LES_1_1_CONTROLS } from "@/content/lessons/les-1-1-controls";
import { QUESTIONS_1_1 } from "@/content/questions/q-1-1";
import { QUESTIONS_1_1_CONTROLS } from "@/content/questions/q-1-1-controls";
import { DIAGNOSTIC_QUESTIONS } from "@/content/questions/diagnostic";
import { FLASHCARDS_1_1 } from "@/content/flashcards/fc-1-1";
import { FLASHCARDS_1_1_CONTROLS } from "@/content/flashcards/fc-1-1-controls";
import { LES_1_2_CHANGE_MANAGEMENT } from "@/content/lessons/les-1-2-change-management";
import { QUESTIONS_1_2 } from "@/content/questions/q-1-2";
import { FLASHCARDS_1_2 } from "@/content/flashcards/fc-1-2";
import { LES_1_3_ENCRYPTION } from "@/content/lessons/les-1-3-encryption";
import { QUESTIONS_1_3_ENCRYPTION } from "@/content/questions/q-1-3-encryption";
import { FLASHCARDS_1_3_ENCRYPTION } from "@/content/flashcards/fc-1-3-encryption";
import { LES_1_3_HASHING_SIGNATURES } from "@/content/lessons/les-1-3-hashing-signatures";
import { QUESTIONS_1_3_HASHING } from "@/content/questions/q-1-3-hashing";
import { FLASHCARDS_1_3_HASHING } from "@/content/flashcards/fc-1-3-hashing";
import { LES_1_3_PKI_CERTIFICATES } from "@/content/lessons/les-1-3-pki-certificates";
import { QUESTIONS_1_3_PKI } from "@/content/questions/q-1-3-pki";
import { FLASHCARDS_1_3_PKI } from "@/content/flashcards/fc-1-3-pki";
import { LES_1_3_TLS_TOOLS } from "@/content/lessons/les-1-3-tls-tools";
import { QUESTIONS_1_3_TLS_TOOLS } from "@/content/questions/q-1-3-tls-tools";
import { FLASHCARDS_1_3_TLS_TOOLS } from "@/content/flashcards/fc-1-3-tls-tools";
import { LES_2_2_THREAT_ACTORS } from "@/content/lessons/les-2-2-threat-actors";
import { QUESTIONS_2_2 } from "@/content/questions/q-2-2";
import { FLASHCARDS_2_2 } from "@/content/flashcards/fc-2-2";
import { LES_2_1_THREAT_INTEL_CVSS } from "@/content/lessons/les-2-1-threat-intel-cvss";
import { QUESTIONS_2_1 } from "@/content/questions/q-2-1";
import { FLASHCARDS_2_1 } from "@/content/flashcards/fc-2-1";
import { LES_2_3_MESSAGE_VECTORS } from "@/content/lessons/les-2-3-message-vectors";
import { QUESTIONS_2_3_MESSAGES } from "@/content/questions/q-2-3-messages";
import { FLASHCARDS_2_3_MESSAGES } from "@/content/flashcards/fc-2-3-messages";
import { LES_2_3_TECHNICAL_VECTORS } from "@/content/lessons/les-2-3-technical-vectors";
import { QUESTIONS_2_3_TECHNICAL } from "@/content/questions/q-2-3-technical";
import { FLASHCARDS_2_3_TECHNICAL } from "@/content/flashcards/fc-2-3-technical";
import { LES_2_3_HUMAN_PHYSICAL_VECTORS } from "@/content/lessons/les-2-3-human-physical-vectors";
import { QUESTIONS_2_3_HUMAN_PHYSICAL } from "@/content/questions/q-2-3-human-physical";
import { FLASHCARDS_2_3_HUMAN_PHYSICAL } from "@/content/flashcards/fc-2-3-human-physical";
import { LES_2_4_SYSTEM_CODE_VULNS } from "@/content/lessons/les-2-4-system-code-vulns";
import { QUESTIONS_2_4 } from "@/content/questions/q-2-4";
import { FLASHCARDS_2_4 } from "@/content/flashcards/fc-2-4";
import { LES_2_6_AI_THREATS } from "@/content/lessons/les-2-6-ai-threats";
import { QUESTIONS_2_6 } from "@/content/questions/q-2-6";
import { FLASHCARDS_2_6 } from "@/content/flashcards/fc-2-6";
import { LES_2_5_MALWARE_IOCS } from "@/content/lessons/les-2-5-malware-iocs";
import { QUESTIONS_2_5_MALWARE } from "@/content/questions/q-2-5-malware";
import { FLASHCARDS_2_5_MALWARE } from "@/content/flashcards/fc-2-5-malware";
import { LES_2_5_NETWORK_SOCIAL_ATTACKS } from "@/content/lessons/les-2-5-network-social-attacks";
import { QUESTIONS_2_5_NETWORK_SOCIAL } from "@/content/questions/q-2-5-network-social";
import { FLASHCARDS_2_5_NETWORK_SOCIAL } from "@/content/flashcards/fc-2-5-network-social";
import { LES_2_5_APP_CREDENTIAL_ATTACKS } from "@/content/lessons/les-2-5-app-credential-attacks";
import { QUESTIONS_2_5_APP_CREDENTIAL } from "@/content/questions/q-2-5-app-credential";
import { FLASHCARDS_2_5_APP_CREDENTIAL } from "@/content/flashcards/fc-2-5-app-credential";
import { LES_3_1_CLOUD } from "@/content/lessons/les-3-1-cloud";
import { QUESTIONS_3_1_CLOUD } from "@/content/questions/q-3-1-cloud";
import { FLASHCARDS_3_1_CLOUD } from "@/content/flashcards/fc-3-1-cloud";
import { LES_3_1_INFRASTRUCTURE_MODELS } from "@/content/lessons/les-3-1-infrastructure-models";
import { QUESTIONS_3_1_INFRASTRUCTURE } from "@/content/questions/q-3-1-infrastructure";
import { FLASHCARDS_3_1_INFRASTRUCTURE } from "@/content/flashcards/fc-3-1-infrastructure";
import { LES_3_2_ZONES_PLACEMENT } from "@/content/lessons/les-3-2-zones-placement";
import { QUESTIONS_3_2_ZONES } from "@/content/questions/q-3-2-zones";
import { FLASHCARDS_3_2_ZONES } from "@/content/flashcards/fc-3-2-zones";
import { LES_3_2_ZERO_TRUST_ACCESS } from "@/content/lessons/les-3-2-zero-trust-access";
import { QUESTIONS_3_2_ZERO_TRUST } from "@/content/questions/q-3-2-zero-trust";
import { FLASHCARDS_3_2_ZERO_TRUST } from "@/content/flashcards/fc-3-2-zero-trust";
import { LES_3_3_DATA_FUNDAMENTALS } from "@/content/lessons/les-3-3-data-fundamentals";
import { QUESTIONS_3_3_DATA_FUNDAMENTALS } from "@/content/questions/q-3-3-data-fundamentals";
import { FLASHCARDS_3_3_DATA_FUNDAMENTALS } from "@/content/flashcards/fc-3-3-data-fundamentals";
import { LES_3_3_DATA_PROTECTION } from "@/content/lessons/les-3-3-data-protection";
import { QUESTIONS_3_3_DATA_PROTECTION } from "@/content/questions/q-3-3-data-protection";
import { FLASHCARDS_3_3_DATA_PROTECTION } from "@/content/flashcards/fc-3-3-data-protection";
import { LES_3_4_RESILIENCE } from "@/content/lessons/les-3-4-resilience";
import { QUESTIONS_3_4_RESILIENCE } from "@/content/questions/q-3-4-resilience";
import { FLASHCARDS_3_4_RESILIENCE } from "@/content/flashcards/fc-3-4-resilience";
import { LES_3_4_BACKUPS_METRICS } from "@/content/lessons/les-3-4-backups-metrics";
import { QUESTIONS_3_4_BACKUPS_METRICS } from "@/content/questions/q-3-4-backups-metrics";
import { FLASHCARDS_3_4_BACKUPS_METRICS } from "@/content/flashcards/fc-3-4-backups-metrics";
import { LES_4_1_HARDENING_DECEPTION } from "@/content/lessons/les-4-1-hardening-deception";
import { QUESTIONS_4_1_HARDENING_DECEPTION } from "@/content/questions/q-4-1-hardening-deception";
import { FLASHCARDS_4_1_HARDENING_DECEPTION } from "@/content/flashcards/fc-4-1-hardening-deception";
import { LES_4_1_ENDPOINT_NETWORK_DEFENSES } from "@/content/lessons/les-4-1-endpoint-network-defenses";
import { QUESTIONS_4_1_ENDPOINT_NETWORK } from "@/content/questions/q-4-1-endpoint-network";
import { FLASHCARDS_4_1_ENDPOINT_NETWORK } from "@/content/flashcards/fc-4-1-endpoint-network";
import { LES_4_1_APP_EMAIL_SECURITY } from "@/content/lessons/les-4-1-app-email-security";
import { QUESTIONS_4_1_APP_EMAIL } from "@/content/questions/q-4-1-app-email";
import { FLASHCARDS_4_1_APP_EMAIL } from "@/content/flashcards/fc-4-1-app-email";
import { LES_4_2_ASSETS_IDENTIFICATION } from "@/content/lessons/les-4-2-assets-identification";
import { QUESTIONS_4_2_ASSETS_IDENTIFICATION } from "@/content/questions/q-4-2-assets-identification";
import { FLASHCARDS_4_2_ASSETS_IDENTIFICATION } from "@/content/flashcards/fc-4-2-assets-identification";
import { LES_4_3_VULN_PRIORITIZATION } from "@/content/lessons/les-4-3-vuln-prioritization";
import { QUESTIONS_4_3_VULN_PRIORITIZATION } from "@/content/questions/q-4-3-vuln-prioritization";
import { FLASHCARDS_4_3_VULN_PRIORITIZATION } from "@/content/flashcards/fc-4-3-vuln-prioritization";
import { LES_4_4_MONITORING } from "@/content/lessons/les-4-4-monitoring";
import { QUESTIONS_4_4_MONITORING } from "@/content/questions/q-4-4-monitoring";
import { FLASHCARDS_4_4_MONITORING } from "@/content/flashcards/fc-4-4-monitoring";
import { LES_4_5_FEDERATION_SSO } from "@/content/lessons/les-4-5-federation-sso";
import { QUESTIONS_4_5_FEDERATION_SSO } from "@/content/questions/q-4-5-federation-sso";
import { FLASHCARDS_4_5_FEDERATION_SSO } from "@/content/flashcards/fc-4-5-federation-sso";
import { LES_4_5_ACCESS_CONTROL } from "@/content/lessons/les-4-5-access-control";
import { QUESTIONS_4_5_ACCESS_CONTROL } from "@/content/questions/q-4-5-access-control";
import { FLASHCARDS_4_5_ACCESS_CONTROL } from "@/content/flashcards/fc-4-5-access-control";
import { LES_4_6_AUTOMATION } from "@/content/lessons/les-4-6-automation";
import { QUESTIONS_4_6_AUTOMATION } from "@/content/questions/q-4-6-automation";
import { FLASHCARDS_4_6_AUTOMATION } from "@/content/flashcards/fc-4-6-automation";
import { LES_4_7_IR_PREP_INVESTIGATION } from "@/content/lessons/les-4-7-ir-prep-investigation";
import { QUESTIONS_4_7_IR_PREP_INVESTIGATION } from "@/content/questions/q-4-7-ir-prep-investigation";
import { FLASHCARDS_4_7_IR_PREP_INVESTIGATION } from "@/content/flashcards/fc-4-7-ir-prep-investigation";
import { LES_4_7_IR_CONTAINMENT_POST } from "@/content/lessons/les-4-7-ir-containment-post";
import { QUESTIONS_4_7_IR_CONTAINMENT_POST } from "@/content/questions/q-4-7-ir-containment-post";
import { FLASHCARDS_4_7_IR_CONTAINMENT_POST } from "@/content/flashcards/fc-4-7-ir-containment-post";
import { LES_4_8_INVESTIGATION_DATA } from "@/content/lessons/les-4-8-investigation-data";
import { QUESTIONS_4_8_INVESTIGATION_DATA } from "@/content/questions/q-4-8-investigation-data";
import { FLASHCARDS_4_8_INVESTIGATION_DATA } from "@/content/flashcards/fc-4-8-investigation-data";
import { LES_5_1_GOVERNANCE } from "@/content/lessons/les-5-1-governance";
import { QUESTIONS_5_1_GOVERNANCE } from "@/content/questions/q-5-1-governance";
import { FLASHCARDS_5_1_GOVERNANCE } from "@/content/flashcards/fc-5-1-governance";
import { LES_5_2_RISK_MANAGEMENT } from "@/content/lessons/les-5-2-risk-management";
import { QUESTIONS_5_2_RISK_MANAGEMENT } from "@/content/questions/q-5-2-risk-management";
import { FLASHCARDS_5_2_RISK_MANAGEMENT } from "@/content/flashcards/fc-5-2-risk-management";
import { LES_5_3_THIRD_PARTY } from "@/content/lessons/les-5-3-third-party";
import { QUESTIONS_5_3_THIRD_PARTY } from "@/content/questions/q-5-3-third-party";
import { FLASHCARDS_5_3_THIRD_PARTY } from "@/content/flashcards/fc-5-3-third-party";
import { LES_5_4_COMPLIANCE_PRIVACY } from "@/content/lessons/les-5-4-compliance-privacy";
import { QUESTIONS_5_4_COMPLIANCE_PRIVACY } from "@/content/questions/q-5-4-compliance-privacy";
import { FLASHCARDS_5_4_COMPLIANCE_PRIVACY } from "@/content/flashcards/fc-5-4-compliance-privacy";
import { LES_5_5_AUDITS_PENTESTS } from "@/content/lessons/les-5-5-audits-pentests";
import { QUESTIONS_5_5_AUDITS_PENTESTS } from "@/content/questions/q-5-5-audits-pentests";
import { FLASHCARDS_5_5_AUDITS_PENTESTS } from "@/content/flashcards/fc-5-5-audits-pentests";
import { LES_5_6_AWARENESS } from "@/content/lessons/les-5-6-awareness";
import { QUESTIONS_5_6_AWARENESS } from "@/content/questions/q-5-6-awareness";
import { FLASHCARDS_5_6_AWARENESS } from "@/content/flashcards/fc-5-6-awareness";
import { REFERENCE_SECTIONS } from "@/content/references/library";
import { SOURCES } from "@/content/references/sources";
import { EXAM_FORMS, MOCK_QUESTIONS } from "@/content/exams/forms";
import { PBQS, PBQ_SETS } from "@/content/pbqs";
import { LABS } from "@/content/labs";
import { buildLibrary } from "@/lib/reference/library";
import type { Flashcard, Lesson, Objective, Question } from "./schemas";

export const BLUEPRINT = SY0_801;
export const CURRICULUM = CURRICULUM_SY0_801;
export const LESSONS: Lesson[] = [LES_0_1_NETWORKING_FOUNDATIONS, LES_1_1_CIA_AAA, LES_1_1_CONTROLS, LES_1_2_CHANGE_MANAGEMENT, LES_1_3_ENCRYPTION, LES_1_3_HASHING_SIGNATURES, LES_1_3_PKI_CERTIFICATES, LES_1_3_TLS_TOOLS, LES_2_2_THREAT_ACTORS, LES_2_1_THREAT_INTEL_CVSS, LES_2_3_MESSAGE_VECTORS, LES_2_3_TECHNICAL_VECTORS, LES_2_3_HUMAN_PHYSICAL_VECTORS, LES_2_4_SYSTEM_CODE_VULNS, LES_2_6_AI_THREATS, LES_2_5_MALWARE_IOCS, LES_2_5_NETWORK_SOCIAL_ATTACKS, LES_2_5_APP_CREDENTIAL_ATTACKS, LES_3_1_CLOUD, LES_3_1_INFRASTRUCTURE_MODELS, LES_3_2_ZONES_PLACEMENT, LES_3_2_ZERO_TRUST_ACCESS, LES_3_3_DATA_FUNDAMENTALS, LES_3_3_DATA_PROTECTION, LES_3_4_RESILIENCE, LES_3_4_BACKUPS_METRICS, LES_4_1_HARDENING_DECEPTION, LES_4_1_ENDPOINT_NETWORK_DEFENSES, LES_4_1_APP_EMAIL_SECURITY, LES_4_2_ASSETS_IDENTIFICATION, LES_4_3_VULN_PRIORITIZATION, LES_4_4_MONITORING, LES_4_5_FEDERATION_SSO, LES_4_5_ACCESS_CONTROL, LES_4_6_AUTOMATION, LES_4_7_IR_PREP_INVESTIGATION, LES_4_7_IR_CONTAINMENT_POST, LES_4_8_INVESTIGATION_DATA, LES_5_1_GOVERNANCE, LES_5_2_RISK_MANAGEMENT, LES_5_3_THIRD_PARTY, LES_5_4_COMPLIANCE_PRIVACY, LES_5_5_AUDITS_PENTESTS, LES_5_6_AWARENESS];
export const QUESTIONS: Question[] = [...QUESTIONS_0_1_NETWORKING, ...QUESTIONS_1_1, ...QUESTIONS_1_1_CONTROLS, ...QUESTIONS_1_2, ...QUESTIONS_1_3_ENCRYPTION, ...QUESTIONS_1_3_HASHING, ...QUESTIONS_1_3_PKI, ...QUESTIONS_1_3_TLS_TOOLS, ...QUESTIONS_2_2, ...QUESTIONS_2_1, ...QUESTIONS_2_3_MESSAGES, ...QUESTIONS_2_3_TECHNICAL, ...QUESTIONS_2_3_HUMAN_PHYSICAL, ...QUESTIONS_2_4, ...QUESTIONS_2_6, ...QUESTIONS_2_5_MALWARE, ...QUESTIONS_2_5_NETWORK_SOCIAL, ...QUESTIONS_2_5_APP_CREDENTIAL, ...QUESTIONS_3_1_CLOUD, ...QUESTIONS_3_1_INFRASTRUCTURE, ...QUESTIONS_3_2_ZONES, ...QUESTIONS_3_2_ZERO_TRUST, ...QUESTIONS_3_3_DATA_FUNDAMENTALS, ...QUESTIONS_3_3_DATA_PROTECTION, ...QUESTIONS_3_4_RESILIENCE, ...QUESTIONS_3_4_BACKUPS_METRICS, ...QUESTIONS_4_1_HARDENING_DECEPTION, ...QUESTIONS_4_1_ENDPOINT_NETWORK, ...QUESTIONS_4_1_APP_EMAIL, ...QUESTIONS_4_2_ASSETS_IDENTIFICATION, ...QUESTIONS_4_3_VULN_PRIORITIZATION, ...QUESTIONS_4_4_MONITORING, ...QUESTIONS_4_5_FEDERATION_SSO, ...QUESTIONS_4_5_ACCESS_CONTROL, ...QUESTIONS_4_6_AUTOMATION, ...QUESTIONS_4_7_IR_PREP_INVESTIGATION, ...QUESTIONS_4_7_IR_CONTAINMENT_POST, ...QUESTIONS_4_8_INVESTIGATION_DATA, ...QUESTIONS_5_1_GOVERNANCE, ...QUESTIONS_5_2_RISK_MANAGEMENT, ...QUESTIONS_5_3_THIRD_PARTY, ...QUESTIONS_5_4_COMPLIANCE_PRIVACY, ...QUESTIONS_5_5_AUDITS_PENTESTS, ...QUESTIONS_5_6_AWARENESS, ...DIAGNOSTIC_QUESTIONS, ...MOCK_QUESTIONS];
export const FLASHCARDS: Flashcard[] = [...FLASHCARDS_0_1_NETWORKING, ...FLASHCARDS_1_1, ...FLASHCARDS_1_1_CONTROLS, ...FLASHCARDS_1_2, ...FLASHCARDS_1_3_ENCRYPTION, ...FLASHCARDS_1_3_HASHING, ...FLASHCARDS_1_3_PKI, ...FLASHCARDS_1_3_TLS_TOOLS, ...FLASHCARDS_2_2, ...FLASHCARDS_2_1, ...FLASHCARDS_2_3_MESSAGES, ...FLASHCARDS_2_3_TECHNICAL, ...FLASHCARDS_2_3_HUMAN_PHYSICAL, ...FLASHCARDS_2_4, ...FLASHCARDS_2_6, ...FLASHCARDS_2_5_MALWARE, ...FLASHCARDS_2_5_NETWORK_SOCIAL, ...FLASHCARDS_2_5_APP_CREDENTIAL, ...FLASHCARDS_3_1_CLOUD, ...FLASHCARDS_3_1_INFRASTRUCTURE, ...FLASHCARDS_3_2_ZONES, ...FLASHCARDS_3_2_ZERO_TRUST, ...FLASHCARDS_3_3_DATA_FUNDAMENTALS, ...FLASHCARDS_3_3_DATA_PROTECTION, ...FLASHCARDS_3_4_RESILIENCE, ...FLASHCARDS_3_4_BACKUPS_METRICS, ...FLASHCARDS_4_1_HARDENING_DECEPTION, ...FLASHCARDS_4_1_ENDPOINT_NETWORK, ...FLASHCARDS_4_1_APP_EMAIL, ...FLASHCARDS_4_2_ASSETS_IDENTIFICATION, ...FLASHCARDS_4_3_VULN_PRIORITIZATION, ...FLASHCARDS_4_4_MONITORING, ...FLASHCARDS_4_5_FEDERATION_SSO, ...FLASHCARDS_4_5_ACCESS_CONTROL, ...FLASHCARDS_4_6_AUTOMATION, ...FLASHCARDS_4_7_IR_PREP_INVESTIGATION, ...FLASHCARDS_4_7_IR_CONTAINMENT_POST, ...FLASHCARDS_4_8_INVESTIGATION_DATA, ...FLASHCARDS_5_1_GOVERNANCE, ...FLASHCARDS_5_2_RISK_MANAGEMENT, ...FLASHCARDS_5_3_THIRD_PARTY, ...FLASHCARDS_5_4_COMPLIANCE_PRIVACY, ...FLASHCARDS_5_5_AUDITS_PENTESTS, ...FLASHCARDS_5_6_AWARENESS];
export { SOURCES, EXAM_FORMS, PBQS, PBQ_SETS, LABS, PREREQUISITES, REFERENCE_SECTIONS };

export const LESSON_BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
export const FLASHCARD_BY_ID = new Map(FLASHCARDS.map((f) => [f.id, f]));
export const OBJECTIVE_BY_ID = new Map<string, Objective>(BLUEPRINT.objectives.map((o) => [o.id, o]));
export const DOMAIN_BY_ID = new Map(BLUEPRINT.domains.map((d) => [d.id, d]));
export const EXAM_FORM_BY_ID = new Map(EXAM_FORMS.map((f) => [f.id, f]));
export const PBQ_BY_ID = new Map(PBQS.map((p) => [p.id, p]));
export const PBQ_SET_BY_ID = new Map(PBQ_SETS.map((x) => [x.id, x]));
/** The mock exam that opens with a PBQ, by PBQ id. These PBQs are held back from practice until that exam has been sat. */
export const EXAM_FORM_OF_PBQ = new Map(EXAM_FORMS.flatMap((f) => f.pbqIds.map((id) => [id, f] as const)));
export const LAB_BY_ID = new Map(LABS.map((l) => [l.id, l]));
/** The lab that runs a simulation, by the simulation's component name. A simulation belongs to at most one lab. */
export const LAB_BY_COMPONENT = new Map<string, (typeof LABS)[number]>(LABS.map((l) => [l.component, l]));

export const PREREQUISITE_BY_ID = new Map(PREREQUISITES.map((p) => [p.id, p]));

/** The Reference Library: each themed section with the lesson content it points at (lib/reference/library.ts). */
export const REFERENCE_LIBRARY = buildLibrary(REFERENCE_SECTIONS, { lessons: LESSONS, flashcards: FLASHCARDS, curriculum: CURRICULUM });
export const REFERENCE_SECTION_BY_ID = new Map(REFERENCE_LIBRARY.map((s) => [s.id, s]));

/**
 * True for a prerequisite topic ("0.1") and for anything numbered under one
 * ("0.1.a"). Prerequisite content is taught but is not on the exam blueprint:
 * see content/objectives/prerequisites.ts for what that excludes it from.
 */
export function isPrerequisite(topicId: string) {
  return topicId.startsWith("0.");
}

/** The prerequisite topic a lesson teaches, if it is a prerequisite lesson. The validator keeps a lesson from mixing the two kinds. */
export function prerequisiteOf(lesson: Pick<Lesson, "objectiveIds"> | undefined) {
  return lesson ? PREREQUISITE_BY_ID.get(lesson.objectiveIds[0]) : undefined;
}

/** Title of an exam objective or of a prerequisite topic. */
export function topicTitle(topicId: string): string | undefined {
  return OBJECTIVE_BY_ID.get(topicId)?.title ?? PREREQUISITE_BY_ID.get(topicId)?.title;
}

/**
 * How a lesson's, question's or card's topic is written on screen: an exam
 * objective keeps its number ("Obj. 1.1" with prefix "Obj. "); a prerequisite
 * topic is never shown as a numbered objective.
 */
export function topicLabel(topicId: string, prefix = ""): string {
  return isPrerequisite(topicId) ? "Prerequisite" : `${prefix}${topicId}`;
}

/** Colour of an exam domain, by any id that starts with the domain's digit. Prerequisite topics have none. */
export function topicColor(topicId: string): string | undefined {
  return DOMAIN_BY_ID.get(topicId[0] as "1")?.color;
}

export function domainOf(objectiveId: string) {
  return DOMAIN_BY_ID.get(objectiveId.split(".")[0] as "1")!;
}

/** Content counts per objective, used by the coverage matrix and validator. */
export function coverageFor(objectiveId: string) {
  const lessons = LESSONS.filter((l) => l.objectiveIds.includes(objectiveId));
  // Reserved mock exam questions are not study material and are never counted here.
  const questions = QUESTIONS.filter((q) => q.objectiveId === objectiveId && q.pool !== "mock");
  const flashcards = FLASHCARDS.filter((f) => f.objectiveId === objectiveId);
  const pbqs = PBQS.filter((p) => p.objectiveIds.includes(objectiveId));
  const labs = LABS.filter((l) => l.objectiveIds.includes(objectiveId));
  const days = CURRICULUM.filter((d) => d.objectiveIds.includes(objectiveId)).map((d) => d.day);
  const obj = OBJECTIVE_BY_ID.get(objectiveId)!;
  const taughtSubtopics = new Set(lessons.flatMap((l) => l.subtopicIds));
  return {
    lessons,
    questions,
    flashcards,
    pbqs,
    labs,
    days,
    subtopicsTotal: obj.subtopics.length,
    subtopicsWithLessons: obj.subtopics.filter((s) => taughtSubtopics.has(s.id)).length,
  };
}
