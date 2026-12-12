/**
 * PBQ results over time, computed from stored attempts. Pure.
 *
 * PBQ performance is kept apart from multiple-choice performance: nothing here
 * reads question attempts, and question accuracy never reads these.
 */
import type { Difficulty } from "@/lib/content/schemas";
import type { PbqAttempt } from "@/lib/state/types";
import type { Pbq, PbqFormat, PbqMode } from "./schema";
import { scorePbq } from "./score";

export interface PbqOutcome {
  attemptId: string;
  pbqId: string;
  mode: PbqMode;
  submittedAt: string;
  earned: number;
  possible: number;
  /** 0..1 */
  fraction: number;
  ms: number;
  hints: number;
  checks: number;
  /** True when this was the first attempt the learner submitted at this PBQ, in either mode. */
  first: boolean;
  format: PbqFormat;
  objectiveIds: string[];
  difficulty: Difficulty;
}

/** Submitted attempts, oldest first. An attempt at a PBQ that no longer exists is left out. */
export function pbqOutcomes(attempts: readonly PbqAttempt[], pbqById: ReadonlyMap<string, Pbq>): PbqOutcome[] {
  const seen = new Set<string>();
  const out: PbqOutcome[] = [];
  const submitted = attempts.filter((a) => a.submittedAt !== null).sort((a, b) => (a.submittedAt! < b.submittedAt! ? -1 : a.submittedAt! > b.submittedAt! ? 1 : 0));
  for (const a of submitted) {
    const pbq = pbqById.get(a.pbqId);
    if (!pbq) continue;
    const r = scorePbq(pbq, a.responses);
    out.push({
      attemptId: a.id,
      pbqId: a.pbqId,
      mode: a.mode,
      submittedAt: a.submittedAt!,
      earned: r.earned,
      possible: r.possible,
      fraction: r.fraction,
      ms: a.activeMs,
      hints: a.hints.length,
      checks: a.checks,
      first: !seen.has(a.pbqId),
      format: pbq.format,
      objectiveIds: pbq.objectiveIds,
      difficulty: pbq.difficulty,
    });
    seen.add(a.pbqId);
  }
  return out;
}

/**
 * Exam-mode attempts at PBQs the learner had never submitted before. Only
 * these say how an unseen task goes: a guided attempt has hints and checks,
 * and a second attempt comes after the solution was shown.
 */
export function unseenExamOutcomes(outcomes: readonly PbqOutcome[]): PbqOutcome[] {
  return outcomes.filter((o) => o.mode === "exam" && o.first);
}

export interface PbqSummary {
  count: number;
  /** Mean share of points earned, as a whole percentage. Null with no attempts. */
  averagePct: number | null;
  /** Attempts that earned every point. */
  full: number;
}

export function summarize(outcomes: readonly PbqOutcome[]): PbqSummary {
  if (!outcomes.length) return { count: 0, averagePct: null, full: 0 };
  const mean = outcomes.reduce((s, o) => s + o.fraction, 0) / outcomes.length;
  return { count: outcomes.length, averagePct: Math.round(mean * 100), full: outcomes.filter((o) => o.earned >= o.possible).length };
}

/** The readiness rule for PBQs. A judgment call, stated on the readiness page; not a CompTIA figure. */
export const PBQ_BENCHMARK = { minPbqs: 8, thresholdPct: 80 } as const;

export interface PbqBenchmark {
  verdict: "met" | "not-met" | "no-data";
  /** Unseen exam-mode attempts counted. */
  counted: number;
  averagePct: number | null;
  minPbqs: number;
  thresholdPct: number;
}

export function pbqBenchmark(outcomes: readonly PbqOutcome[]): PbqBenchmark {
  const s = summarize(unseenExamOutcomes(outcomes));
  const verdict = s.count === 0 ? "no-data" : s.count >= PBQ_BENCHMARK.minPbqs && (s.averagePct ?? 0) >= PBQ_BENCHMARK.thresholdPct ? "met" : "not-met";
  return { verdict, counted: s.count, averagePct: s.averagePct, minPbqs: PBQ_BENCHMARK.minPbqs, thresholdPct: PBQ_BENCHMARK.thresholdPct };
}

/** Results grouped by PBQ format, in the order formats first appear. */
export function summarizeByFormat(outcomes: readonly PbqOutcome[]): ({ format: PbqFormat } & PbqSummary)[] {
  const groups = new Map<PbqFormat, PbqOutcome[]>();
  for (const o of outcomes) groups.set(o.format, [...(groups.get(o.format) ?? []), o]);
  return [...groups].map(([format, list]) => ({ format, ...summarize(list) }));
}

export interface PbqHistory {
  attempts: number;
  /** The newest submitted attempt in each mode. */
  lastExam: PbqOutcome | null;
  lastGuided: PbqOutcome | null;
  /** The best exam-mode result, as a whole percentage. */
  bestExamPct: number | null;
}

export function historyFor(outcomes: readonly PbqOutcome[], pbqId: string): PbqHistory {
  const mine = outcomes.filter((o) => o.pbqId === pbqId);
  const exam = mine.filter((o) => o.mode === "exam");
  const guided = mine.filter((o) => o.mode === "guided");
  return {
    attempts: mine.length,
    lastExam: exam.at(-1) ?? null,
    lastGuided: guided.at(-1) ?? null,
    bestExamPct: exam.length ? Math.round(Math.max(...exam.map((o) => o.fraction)) * 100) : null,
  };
}

/**
 * The PBQs offered for free practice. A PBQ that opens a mock exam is held
 * back until the learner has an attempt at it, which in practice means until
 * that exam has been sat, so the exam meets it unseen. An attempt of any kind
 * counts, so a PBQ started before it was held back does not vanish with work
 * in it.
 */
export function practicePbqs<T extends { id: string }>(pbqs: readonly T[], heldForExams: { has(id: string): boolean }, attempts: readonly PbqAttempt[]): T[] {
  const attempted = new Set(attempts.map((a) => a.pbqId));
  return pbqs.filter((p) => !heldForExams.has(p.id) || attempted.has(p.id));
}

/**
 * PBQs for a "weakest objectives" block. PBQs already started in this sitting
 * come first so the list does not change under the learner; then PBQs never
 * submitted before, weakest objective first; then the rest, weakest first.
 * An objective with no mastery score counts as the weakest. A PBQ that is
 * reserved for an exam-mode set or for a mock exam is left out until it has
 * been submitted once, so the day or the exam that runs it still gets a
 * first attempt.
 */
export function pickWeakestPbqs(args: {
  pbqs: readonly Pbq[];
  attempts: readonly PbqAttempt[];
  /** Mastery score 0..100 per objective id; missing or null means no evidence. */
  scoreByObjective: ReadonlyMap<string, number | null>;
  count: number;
  /** Start of the sitting (ISO time). Exam-mode attempts started at or after it belong to this block. */
  since?: string;
  /** Ids of PBQs that belong to an exam-mode set or open a mock exam. */
  reserved?: ReadonlySet<string>;
}): string[] {
  const { pbqs, attempts, scoreByObjective, count, since, reserved } = args;
  const known = new Set(pbqs.map((p) => p.id));
  const sticky: string[] = [];
  if (since) {
    for (const a of [...attempts].sort((x, y) => (x.startedAt < y.startedAt ? -1 : 1))) {
      if (a.mode === "exam" && a.startedAt >= since && known.has(a.pbqId) && !sticky.includes(a.pbqId)) sticky.push(a.pbqId);
    }
  }
  const submittedBefore = new Set(attempts.filter((a) => a.submittedAt !== null && (!since || a.startedAt < since)).map((a) => a.pbqId));
  const weakness = (p: Pbq) => Math.min(...p.objectiveIds.map((o) => scoreByObjective.get(o) ?? -1));
  const everSubmitted = new Set(attempts.filter((a) => a.submittedAt !== null).map((a) => a.pbqId));
  const rest = pbqs
    .filter((p) => !sticky.includes(p.id) && (!reserved?.has(p.id) || everSubmitted.has(p.id)))
    .sort((a, b) => Number(submittedBefore.has(a.id)) - Number(submittedBefore.has(b.id)) || weakness(a) - weakness(b) || a.id.localeCompare(b.id))
    .map((p) => p.id);
  return [...sticky, ...rest].slice(0, Math.max(0, count));
}
