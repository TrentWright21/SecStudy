/**
 * Question selection for review days (cumulative quizzes and remediation).
 * Pure functions: given the question bank, past attempts and mastery, choose
 * which questions to serve. Only the practice and lesson-check pools are used,
 * so the diagnostic and the reserved mock-exam pool stay out of review.
 */
import type { Question } from "@/lib/content/schemas";
import type { MasteryResult } from "@/lib/mastery/mastery";
import type { QuestionAttempt } from "@/lib/state/types";

const REVIEWABLE = new Set<string>(["practice", "lesson-check"]);

interface History {
  last: QuestionAttempt | undefined;
  count: number;
}

function historyById(attempts: QuestionAttempt[]): Map<string, History> {
  const map = new Map<string, History>();
  for (const a of attempts) {
    const h = map.get(a.questionId) ?? { last: undefined, count: 0 };
    h.count += 1;
    if (!h.last || a.at > h.last.at) h.last = a;
    map.set(a.questionId, h);
  }
  return map;
}

/**
 * Priority for review: last answered wrong first, then never seen, then
 * answered correctly longest ago. Ties fall back to id order, so the choice is
 * stable for the same history.
 */
function rank(pool: Question[], hist: Map<string, History>): Question[] {
  const bucket = (q: Question) => {
    const h = hist.get(q.id);
    if (h?.last && !h.last.correct) return 0;
    if (!h) return 1;
    return 2;
  };
  return [...pool].sort((a, b) => {
    const ba = bucket(a);
    const bb = bucket(b);
    if (ba !== bb) return ba - bb;
    if (ba === 2) {
      const la = hist.get(a.id)?.last?.at ?? "";
      const lb = hist.get(b.id)?.last?.at ?? "";
      if (la !== lb) return la.localeCompare(lb);
    }
    return a.id.localeCompare(b.id);
  });
}

/**
 * Cumulative quiz: spread `total` questions as evenly as possible across the
 * objectives, each objective's share chosen by review priority. Objectives with
 * too few questions give their unused share to the others.
 */
export function cumulativeQuizIds(
  questions: Question[],
  attempts: QuestionAttempt[],
  objectiveIds: string[],
  total = 12,
): string[] {
  const hist = historyById(attempts);
  const ranked = objectiveIds.map((o) => rank(questions.filter((q) => REVIEWABLE.has(q.pool) && q.objectiveId === o), hist));
  const picked: string[][] = ranked.map(() => []);
  let remaining = total;
  // Round-robin so the split stays even and spare slots flow to objectives that still have questions.
  while (remaining > 0) {
    let progressed = false;
    for (let i = 0; i < ranked.length && remaining > 0; i++) {
      const next = ranked[i][picked[i].length];
      if (next) {
        picked[i].push(next.id);
        remaining -= 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  // Interleave objectives so the quiz does not run one topic at a time.
  const out: string[] = [];
  const longest = Math.max(0, ...picked.map((p) => p.length));
  for (let k = 0; k < longest; k++) for (const p of picked) if (p[k]) out.push(p[k]);
  return out;
}

export interface QuizScope {
  objectiveIds: string[];
  total: number;
}

/**
 * What a day's cumulative quiz covers, and how long it is.
 * A review day teaches no lesson and uses its review objectives. A day that teaches a lesson and then
 * closes a domain with a cumulative quiz covers every objective the day lists, the new lesson's included,
 * and is longer so that each objective still gets a fair share.
 */
export function cumulativeScope(day: { objectiveIds: string[]; reviewObjectiveIds: string[]; lessonIds: string[] }): QuizScope {
  if (day.lessonIds.length > 0 && day.objectiveIds.length > 1) {
    const objectiveIds = [...day.objectiveIds].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    return { objectiveIds, total: 3 * objectiveIds.length };
  }
  return { objectiveIds: day.reviewObjectiveIds.length ? day.reviewObjectiveIds : day.objectiveIds, total: 12 };
}

export interface RemediationPlan {
  objectiveId: string;
  reason: string;
  questionIds: string[];
}

/**
 * Remediation: pick the weakest objective among `objectiveIds` and serve its
 * highest-priority practice questions. "Weakest" means the lowest mastery
 * score; an objective with no score yet counts as weaker than any scored one
 * that has evidence, because nothing is known about it.
 */
export function remediationPlan(
  questions: Question[],
  attempts: QuestionAttempt[],
  mastery: MasteryResult[],
  objectiveIds: string[],
  count = 8,
): RemediationPlan | null {
  const candidates = objectiveIds
    .map((o) => ({ o, m: mastery.find((r) => r.objectiveId === o), n: questions.filter((q) => REVIEWABLE.has(q.pool) && q.objectiveId === o).length }))
    .filter((c) => c.n > 0);
  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    const sa = a.m?.score ?? -1;
    const sb = b.m?.score ?? -1;
    if (sa !== sb) return sa - sb;
    return a.o.localeCompare(b.o, undefined, { numeric: true });
  });
  const weakest = candidates[0];
  const hist = historyById(attempts);
  const ids = rank(questions.filter((q) => REVIEWABLE.has(q.pool) && q.objectiveId === weakest.o), hist)
    .slice(0, count)
    .map((q) => q.id);
  const score = weakest.m?.score;
  let reason: string;
  if (score === null || score === undefined) reason = "No mastery evidence yet, so it is treated as the weakest.";
  else reason = `Lowest mastery score of the objectives in review (${Math.round(score)}).`;
  return { objectiveId: weakest.o, reason, questionIds: ids };
}
