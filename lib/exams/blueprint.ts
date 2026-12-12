/**
 * Mock exam blueprint: how many questions each domain gets, whether a form is
 * complete enough to sit, and the order its questions are served in.
 *
 * Pure functions. The numbers come from the exam blueprint (question count and
 * domain weights), never from constants in the UI.
 */
import type { ExamForm, Question } from "@/lib/content/schemas";
import { choiceOrder } from "@/lib/scoring/choice-order";

export interface Weighted {
  id: string;
  weight: number;
}

export interface ExamSpec {
  questions: number;
  minutes: number;
  domains: Weighted[];
  /** Performance-based questions at the start of every form. */
  pbqs: number;
}

/**
 * How many performance-based questions open each mock exam. This is the app's
 * own number: CompTIA does not publish how many an exam has. They sit on top
 * of the multiple-choice questions and inside the same time limit.
 */
export const MOCK_EXAM_PBQS = 3;

/**
 * Split `total` seats in proportion to the weights (largest-remainder method).
 * Integer arithmetic only, so 24% of 90 cannot drift to 21.599...
 * A tie between remainders goes to the heavier domain, then the lower id.
 */
export function allocate(total: number, weights: Weighted[]): Map<string, number> {
  if (!Number.isInteger(total) || total < 0) throw new RangeError("total must be a non-negative integer");
  const sum = weights.reduce((s, w) => s + w.weight, 0);
  if (weights.length === 0 || sum <= 0 || weights.some((w) => !Number.isInteger(w.weight) || w.weight < 0))
    throw new RangeError("weights must be non-negative integers with a positive sum");
  const rows = weights.map((w) => ({ ...w, seats: Math.floor((total * w.weight) / sum), rem: (total * w.weight) % sum }));
  let left = total - rows.reduce((s, r) => s + r.seats, 0);
  const order = [...rows].sort((a, b) => b.rem - a.rem || b.weight - a.weight || a.id.localeCompare(b.id, undefined, { numeric: true }));
  for (const r of order) {
    if (left === 0) break;
    r.seats++;
    left--;
  }
  return new Map(rows.map((r) => [r.id, r.seats]));
}

export interface FormStatus {
  formId: string;
  /** True only when the form matches the blueprint exactly and has no problems. */
  ready: boolean;
  have: number;
  need: number;
  byDomain: { domainId: string; have: number; need: number }[];
  /** Performance-based questions the form lists that exist, and how many it must have. */
  pbqs: { have: number; need: number };
  /** Reasons the form cannot be used, other than being short of questions. */
  problems: string[];
}

/**
 * Compare a form with the blueprint. A form is never topped up from another
 * pool, and it is ready only with exactly the questions and the
 * performance-based questions the blueprint asks for.
 */
export function formStatus(form: ExamForm, questionById: ReadonlyMap<string, Question>, spec: ExamSpec, pbqIds: { has(id: string): boolean }): FormStatus {
  const need = allocate(spec.questions, spec.domains);
  const have = new Map<string, number>(spec.domains.map((d) => [d.id, 0]));
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const id of form.questionIds) {
    if (seen.has(id)) {
      problems.push(`${id} is listed twice`);
      continue;
    }
    seen.add(id);
    const q = questionById.get(id);
    if (!q) problems.push(`${id} does not exist`);
    else if (q.pool !== "mock") problems.push(`${id} is not in the reserved mock pool`);
    else have.set(q.domain, (have.get(q.domain) ?? 0) + 1);
  }
  const byDomain = spec.domains.map((d) => ({ domainId: d.id, have: have.get(d.id) ?? 0, need: need.get(d.id) ?? 0 }));
  for (const d of byDomain) if (d.have > d.need) problems.push(`domain ${d.domainId} has ${d.have} questions, more than the ${d.need} the blueprint allows`);
  const total = byDomain.reduce((s, d) => s + d.have, 0);
  const pbqSeen = new Set<string>();
  for (const id of form.pbqIds) {
    if (pbqSeen.has(id)) problems.push(`performance-based question ${id} is listed twice`);
    else if (!pbqIds.has(id)) problems.push(`performance-based question ${id} does not exist`);
    pbqSeen.add(id);
  }
  const pbqHave = [...pbqSeen].filter((id) => pbqIds.has(id)).length;
  if (pbqHave > spec.pbqs) problems.push(`${pbqHave} performance-based questions, more than the ${spec.pbqs} a form has`);
  return {
    formId: form.id,
    ready: problems.length === 0 && byDomain.every((d) => d.have === d.need) && pbqHave === spec.pbqs,
    have: total,
    need: spec.questions,
    byDomain,
    pbqs: { have: pbqHave, need: spec.pbqs },
    problems,
  };
}

/**
 * The order questions are served in. Domains are mixed, as on the real exam.
 * Deterministic for a given seed (the attempt id), so an attempt keeps its
 * order across reloads and a retake gets a different one.
 */
export function serveOrder(questionIds: readonly string[], seed: string): string[] {
  return choiceOrder(`exam:${seed}`, questionIds.length).map((i) => questionIds[i]);
}
