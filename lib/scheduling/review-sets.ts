/**
 * Question selection for review days (cumulative quizzes and remediation).
 * Pure functions: given the question bank, past attempts and mastery, choose
 * which questions to serve. Only the practice and lesson-check pools are used,
 * so the diagnostic and the reserved mock-exam pool stay out of review.
 */
import type { Question } from "@/lib/content/schemas";
import type { WeakObjective } from "@/lib/exams/results";
import type { MasteryResult } from "@/lib/mastery/mastery";
import type { QuestionAttempt } from "@/lib/state/types";

const REVIEWABLE = new Set<string>(["practice", "lesson-check"]);

/** A check block with this ref quizzes the objectives that the same day's remediation block drilled. */
export const WEAK_TOPICS_REF = "weak-topics";
/** A check block with this ref serves questions not answered before, spread over the domains by exam weight. */
export const MIXED_UNSEEN_REF = "mixed-unseen";

const numeric = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
const reviewable = (questions: Question[], objectiveId: string) => questions.filter((q) => REVIEWABLE.has(q.pool) && q.objectiveId === objectiveId);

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
 * Share `total` picks out over several ranked lists, one at a time in list
 * order, so the split stays even, the earlier lists get any extra, and a list
 * that runs out gives its unused share to the others.
 */
function share<T>(ranked: T[][], total: number): T[][] {
  const picked: T[][] = ranked.map(() => []);
  let remaining = total;
  while (remaining > 0) {
    let progressed = false;
    for (let i = 0; i < ranked.length && remaining > 0; i++) {
      const next = ranked[i][picked[i].length];
      if (next !== undefined) {
        picked[i].push(next);
        remaining -= 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return picked;
}

/** Take the lists in turn, so a set does not run one topic at a time. */
function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const longest = Math.max(0, ...lists.map((p) => p.length));
  for (let k = 0; k < longest; k++) for (const p of lists) if (p[k] !== undefined) out.push(p[k]);
  return out;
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
  const ranked = objectiveIds.map((o) => rank(reviewable(questions, o), hist).map((q) => q.id));
  return interleave(share(ranked, total));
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

/** How many questions a remediation block serves: about two and a half minutes each, which leaves time to read every explanation. */
export function remediationCount(minutes: number): number {
  return Math.max(4, Math.round(minutes / 2.5));
}

export interface DrillTarget {
  objectiveId: string;
  /** Why this objective was chosen, in words the learner sees. */
  reason: string;
}

export interface Drill {
  targets: (DrillTarget & { questionIds: string[] })[];
  /** Every question of the drill, the objectives taken in turn. */
  questionIds: string[];
}

/**
 * The objectives a mock exam says to drill: its weakest objectives in the
 * order the results screen lists them (lowest share correct first), leaving
 * out any objective that has no practice question.
 */
export function examTargets(questions: Question[], weak: WeakObjective[], max = 3): DrillTarget[] {
  return weak
    .filter((w) => reviewable(questions, w.objectiveId).length > 0)
    .slice(0, max)
    .map((w) => ({ objectiveId: w.objectiveId, reason: `Missed ${w.missed} of ${w.total} on the exam.` }));
}

/**
 * The objectives to drill when no mock exam result can be used: the lowest
 * mastery scores. An objective with no score yet counts as weaker than any
 * scored one, because nothing is known about it.
 */
export function masteryTargets(questions: Question[], mastery: MasteryResult[], objectiveIds: string[], max = 3): DrillTarget[] {
  const scoreOf = new Map(mastery.map((m) => [m.objectiveId, m.score]));
  return objectiveIds
    .filter((o) => reviewable(questions, o).length > 0)
    .map((o) => ({ o, score: scoreOf.get(o) ?? null }))
    .sort((a, b) => (a.score ?? -1) - (b.score ?? -1) || numeric(a.o, b.o))
    .slice(0, max)
    .map(({ o, score }) => ({ objectiveId: o, reason: score === null ? "No mastery evidence yet." : `Mastery score ${Math.round(score)}.` }));
}

/**
 * A drill on several objectives at once: `total` questions shared out evenly,
 * the first target getting any extra, each objective's share chosen by review
 * priority (missed before, then never seen, then answered correctly longest
 * ago). Null when the targets have no practice question between them.
 */
export function drill(questions: Question[], attempts: QuestionAttempt[], targets: DrillTarget[], total: number): Drill | null {
  const hist = historyById(attempts);
  const ranked = targets.map((t) => rank(reviewable(questions, t.objectiveId), hist).map((q) => q.id));
  const picked = share(ranked, total);
  const withIds = targets.map((t, i) => ({ ...t, questionIds: picked[i] })).filter((t) => t.questionIds.length > 0);
  if (!withIds.length) return null;
  return { targets: withIds, questionIds: interleave(withIds.map((t) => t.questionIds)) };
}

/**
 * Order for a quiz that checks whether a drill worked: questions never
 * answered come first, then questions last answered wrong, then ones answered
 * correctly longest ago. Anything answered since `since` (the drill itself)
 * goes to the back, missed ones before correct ones, so the quiz repeats the
 * drill only when the objective has nothing else left.
 */
function rankFresh(pool: Question[], hist: Map<string, History>, since: string): Question[] {
  const bucket = (q: Question) => {
    const last = hist.get(q.id)?.last;
    if (!last) return 0;
    if (last.at >= since) return last.correct ? 4 : 3;
    return last.correct ? 2 : 1;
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
 * Weak-topic quiz: `total` questions spread evenly over the objectives a drill
 * covered, preferring questions the drill did not use (see rankFresh).
 * `since` is when the study session began.
 */
export function weakTopicQuizIds(questions: Question[], attempts: QuestionAttempt[], objectiveIds: string[], total: number, since: string): string[] {
  const hist = historyById(attempts);
  const ranked = objectiveIds.map((o) => rankFresh(reviewable(questions, o), hist, since).map((q) => q.id));
  return interleave(share(ranked, total));
}

/** Whole numbers that add up to `total`, in proportion to the weights (largest remainders get the spare ones). */
export function quotas(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (w * total) / sum);
  const out = exact.map(Math.floor);
  let spare = total - out.reduce((a, b) => a + b, 0);
  const byRemainder = exact.map((x, i) => ({ i, r: x - Math.floor(x) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of byRemainder) {
    if (spare <= 0) break;
    out[i] += 1;
    spare -= 1;
  }
  return out;
}

export interface MixedQuiz {
  questionIds: string[];
  /** How many of them have never been answered before. */
  unseen: number;
}

/**
 * Mixed quiz of unseen questions: `total` questions split over the domains by
 * their exam weights. Inside a domain the objectives are taken in turn,
 * starting with the one practised longest ago, and only never-answered
 * questions are used while the domain has any. A domain that runs out is
 * filled with questions last answered wrong, then with ones answered
 * correctly longest ago.
 */
export function mixedUnseenQuiz(questions: Question[], attempts: QuestionAttempt[], domains: { id: string; weight: number }[], total = 20): MixedQuiz {
  const hist = historyById(attempts);
  const pool = questions.filter((q) => REVIEWABLE.has(q.pool));
  const lastPractised = new Map<string, string>();
  for (const q of pool) {
    const at = hist.get(q.id)?.last?.at;
    if (at && at > (lastPractised.get(q.objectiveId) ?? "")) lastPractised.set(q.objectiveId, at);
  }
  const lastAt = (q: Question) => hist.get(q.id)?.last?.at ?? "";
  const byId = (a: Question, b: Question) => a.id.localeCompare(b.id);
  const quota = quotas(domains.map((d) => d.weight), total);
  const perDomain = domains.map((d, i) => {
    const objectives = [...new Set(pool.filter((q) => q.domain === d.id).map((q) => q.objectiveId))].sort(
      (a, b) => (lastPractised.get(a) ?? "").localeCompare(lastPractised.get(b) ?? "") || numeric(a, b),
    );
    const lists = (keep: (q: Question) => boolean, order: (a: Question, b: Question) => number) => objectives.map((o) => pool.filter((q) => q.objectiveId === o && keep(q)).sort(order));
    const unseen = interleave(share(lists((q) => !hist.has(q.id), byId), quota[i]));
    const missed = interleave(share(lists((q) => hist.get(q.id)?.last?.correct === false, byId), quota[i] - unseen.length));
    const stale = interleave(share(lists((q) => hist.get(q.id)?.last?.correct === true, (a, b) => lastAt(a).localeCompare(lastAt(b)) || byId(a, b)), quota[i] - unseen.length - missed.length));
    return [...unseen, ...missed, ...stale].map((q) => q.id);
  });
  const questionIds = interleave(perDomain);
  return { questionIds, unseen: questionIds.filter((id) => !hist.has(id)).length };
}
