/**
 * Mock exam results, computed from the raw answers of an attempt.
 *
 * Everything here is a raw count or a raw percentage. Nothing converts a
 * result into CompTIA's 100-900 scale or into a chance of passing: CompTIA
 * does not publish how answers map to the scale, so any conversion would be
 * invented.
 *
 * Two figures are reported for the same answers:
 *   - correct: questions answered fully correctly (all-or-nothing);
 *   - credit:  the same, plus partial credit on multiple-response questions
 *              (the practice rule in lib/scoring/scoring.ts).
 * An unanswered question scores zero in both.
 *
 * The performance-based questions that open a sitting are scored apart from
 * the multiple-choice questions (scoreExamPbqs), by the partial-credit rules
 * in lib/pbq/score.ts. The two results are never added into one figure:
 * CompTIA does not publish how it weighs one kind of question against the
 * other, so any combined score would be invented.
 */
import type { ExamAttempt } from "@/lib/state/types";
import type { Question } from "@/lib/content/schemas";
import type { Pbq } from "@/lib/pbq/schema";
import { scorePbq, type PbqResult } from "@/lib/pbq/score";
import { scoreAnswer } from "@/lib/scoring/scoring";

export interface ExamLine {
  /** 1-based position in the order served. */
  n: number;
  questionId: string;
  objectiveId: string;
  domain: string;
  selected: string[];
  answered: boolean;
  correct: boolean;
  /** 0..1 */
  score: number;
  flagged: boolean;
  ms: number;
}

export interface Tally {
  total: number;
  answered: number;
  correct: number;
  /** Sum of per-question scores, including partial credit. */
  credit: number;
}

export interface ExamResult {
  lines: ExamLine[];
  overall: Tally;
  byDomain: (Tally & { domainId: string })[];
  byObjective: (Tally & { objectiveId: string })[];
  flagged: number;
  timeUsedMs: number;
  limitMs: number;
  expired: boolean;
}

const numeric = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/** Whole-number percentage, or null when there is nothing to divide by. */
export function pct(part: number, whole: number): number | null {
  return whole > 0 ? Math.round((100 * part) / whole) : null;
}

function tally(lines: ExamLine[]): Tally {
  return {
    total: lines.length,
    answered: lines.filter((l) => l.answered).length,
    correct: lines.filter((l) => l.correct).length,
    credit: lines.reduce((s, l) => s + l.score, 0),
  };
}

function group<K extends string>(lines: ExamLine[], key: (l: ExamLine) => string, name: K) {
  const ids = [...new Set(lines.map(key))].sort(numeric);
  return ids.map((id) => ({ [name]: id, ...tally(lines.filter((l) => key(l) === id)) }) as Tally & Record<K, string>);
}

/** Score an attempt. A question that no longer exists in the content is left out. */
export function scoreExam(a: ExamAttempt, questionById: ReadonlyMap<string, Question>): ExamResult {
  const lines: ExamLine[] = [];
  a.questionIds.forEach((id, i) => {
    const q = questionById.get(id);
    if (!q) return;
    const selected = a.answers[id] ?? [];
    const answered = selected.length > 0;
    const { correct, score } = answered ? scoreAnswer(q, selected) : { correct: false, score: 0 };
    lines.push({ n: i + 1, questionId: id, objectiveId: q.objectiveId, domain: q.domain, selected, answered, correct, score, flagged: a.flagged.includes(id), ms: a.timeMs[id] ?? 0 });
  });
  return {
    lines,
    overall: tally(lines),
    byDomain: group(lines, (l) => l.domain, "domainId"),
    byObjective: group(lines, (l) => l.objectiveId, "objectiveId"),
    flagged: lines.filter((l) => l.flagged).length,
    timeUsedMs: a.activeMs,
    limitMs: a.limitMs,
    expired: a.expired,
  };
}

export interface ExamPbqLine {
  /** 1-based position among the sitting's performance-based questions. */
  n: number;
  pbqId: string;
  result: PbqResult;
  /** Parts the learner changed, out of all parts. */
  partsAnswered: number;
  parts: number;
  flagged: boolean;
  ms: number;
}

export interface ExamPbqResult {
  lines: ExamPbqLine[];
  earned: number;
  possible: number;
  /** Share of the section's points earned, 0..1. Zero when the sitting had no performance-based questions. */
  fraction: number;
  /** Time the performance-based questions were on screen. */
  ms: number;
}

/**
 * Score the performance-based questions of a sitting from what was entered.
 * Works on an open attempt too, where it is used only to say which parts are
 * still untouched. A PBQ that no longer exists in the content is left out.
 */
export function scoreExamPbqs(a: ExamAttempt, pbqById: ReadonlyMap<string, Pbq>): ExamPbqResult {
  const lines: ExamPbqLine[] = [];
  a.pbqIds.forEach((id, i) => {
    const pbq = pbqById.get(id);
    if (!pbq) return;
    const result = scorePbq(pbq, a.pbqResponses[id] ?? {});
    lines.push({ n: i + 1, pbqId: id, result, partsAnswered: pbq.parts.length - result.unanswered.length, parts: pbq.parts.length, flagged: a.flagged.includes(id), ms: a.timeMs[id] ?? 0 });
  });
  const possible = lines.reduce((s, l) => s + l.result.possible, 0);
  const earned = Math.round(lines.reduce((s, l) => s + l.result.earned, 0) * 100) / 100;
  return { lines, earned, possible, fraction: possible ? earned / possible : 0, ms: lines.reduce((s, l) => s + l.ms, 0) };
}

export interface WeakObjective {
  objectiveId: string;
  missed: number;
  total: number;
  /** Percentage fully correct. */
  pctCorrect: number;
}

/**
 * Objectives to study next: every objective with at least one miss, ordered by
 * the lowest share correct, then by the most misses, then by objective number.
 */
export function weakestObjectives(r: ExamResult, limit = 5): WeakObjective[] {
  return r.byObjective
    .filter((o) => o.correct < o.total)
    .map((o) => ({ objectiveId: o.objectiveId, missed: o.total - o.correct, total: o.total, pctCorrect: pct(o.correct, o.total) ?? 0 }))
    .sort((a, b) => a.pctCorrect - b.pctCorrect || b.missed - a.missed || numeric(a.objectiveId, b.objectiveId))
    .slice(0, limit);
}

/**
 * The sitting a remediation day works from: the latest submitted sitting of
 * the form the day names, or, when that form has not been sat (or the day
 * names none), the latest submitted sitting of any form.
 */
export function sittingToRemediate(exams: ExamAttempt[], formId?: string): ExamAttempt | undefined {
  const latest = (list: ExamAttempt[]) => list.reduce<ExamAttempt | undefined>((best, x) => (!best || x.submittedAt! > best.submittedAt! ? x : best), undefined);
  const submitted = exams.filter((x) => x.submittedAt !== null);
  return (formId ? latest(submitted.filter((x) => x.formId === formId)) : undefined) ?? latest(submitted);
}

export interface Pacing {
  /** Time budget per question if the time not spent on performance-based questions were spread evenly. */
  budgetMs: number;
  /** Average time on the questions that were opened; null when no time was recorded. */
  averageMs: number | null;
  /** Questions that took more than twice the even budget, slowest first. */
  slow: ExamLine[];
  /** Questions never opened (no time recorded and no answer). */
  notReached: number;
}

/** `pbqMs` is the time the sitting's performance-based questions were on screen; it is taken out of the budget for the questions. */
export function pacing(r: ExamResult, pbqMs = 0): Pacing {
  const budgetMs = r.lines.length ? Math.max(0, r.limitMs - pbqMs) / r.lines.length : 0;
  const opened = r.lines.filter((l) => l.ms > 0);
  return {
    budgetMs,
    averageMs: opened.length ? opened.reduce((s, l) => s + l.ms, 0) / opened.length : null,
    slow: r.lines.filter((l) => l.ms > 2 * budgetMs).sort((a, b) => b.ms - a.ms),
    notReached: r.lines.filter((l) => l.ms === 0 && !l.answered).length,
  };
}

export interface SittingSummary {
  attemptId: string;
  formId: string;
  submittedAt: string;
  total: number;
  correct: number;
  pctCorrect: number;
  /** False when the same form had been sat before: the questions were no longer unseen. */
  firstSitting: boolean;
}

export type BenchmarkVerdict = "met" | "not-met" | "no-data";

export interface MockBenchmark {
  verdict: BenchmarkVerdict;
  /** The most recent first sittings considered, newest first. */
  recent: SittingSummary[];
  /** How many of them reached the threshold. */
  reached: number;
  threshold: number;
  needed: number;
  /** How many of the most recent first sittings are looked at. */
  window: number;
}

/**
 * Readiness benchmark: at least `needed` of the `window` most recent
 * full-length first sittings scored `threshold`% or more fully correct.
 * Retakes of a form are ignored because the questions were already seen.
 */
export function mockBenchmark(sittings: SittingSummary[], fullLength: number, threshold = 85, needed = 2, window = 3): MockBenchmark {
  const recent = sittings
    .filter((s) => s.firstSitting && s.total === fullLength)
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))
    .slice(0, window);
  // Compared on raw counts, so a rounded percentage can never lift a sitting over the line.
  const reached = recent.filter((s) => s.correct * 100 >= threshold * s.total).length;
  const verdict: BenchmarkVerdict = reached >= needed ? "met" : recent.length < needed ? "no-data" : "not-met";
  return { verdict, recent, reached, threshold, needed, window };
}
