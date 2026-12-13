/** Read-only views computed from AppState. No stored or invented numbers. */
import type { AppState, ExamAttempt, PbqAttempt } from "./types";
import { BLUEPRINT, CURRICULUM, EXAM_FORM_BY_ID, FLASHCARDS, LESSONS, LESSON_BY_ID, PBQ_BY_ID, QUESTIONS, QUESTION_BY_ID } from "@/lib/content";
import { pbqBenchmark, pbqOutcomes, type PbqBenchmark, type PbqOutcome } from "@/lib/pbq/stats";
import { isBeingSat } from "@/lib/exams/attempt";
import { mockBenchmark, pct, scoreExam, sittingToRemediate, weakestObjectives, type MockBenchmark, type SittingSummary } from "@/lib/exams/results";
import {
  MIXED_UNSEEN_REF,
  WEAK_TOPICS_REF,
  cumulativeQuizIds,
  cumulativeScope,
  drill,
  examTargets,
  masteryTargets,
  mixedUnseenQuiz,
  remediationCount,
  remediationPlan,
  weakTopicQuizIds,
  type Drill,
  type DrillTarget,
  type MixedQuiz,
  type RemediationPlan,
} from "@/lib/scheduling/review-sets";
import type { CurriculumDay } from "@/lib/content/schemas";
import { buildSchedule, type Schedule } from "@/lib/scheduling/schedule";
import { addDays, daysBetween, toISODate } from "@/lib/scheduling/dates";
import { computeMastery, rollup, type MasteryResult } from "@/lib/mastery/mastery";
import { isDue } from "@/lib/srs/fsrs";
import { activeSession, completedDays } from "./actions";

export function scheduleFor(s: AppState, now: Date): Schedule {
  const reschedules: Record<number, string> = {};
  for (const [k, v] of Object.entries(s.reschedules)) reschedules[Number(k)] = v;
  return buildSchedule({
    curriculum: CURRICULUM,
    startDate: s.settings.startDate,
    examDate: s.settings.examDate,
    studyDays: s.settings.studyDays,
    minutesPerDay: s.settings.minutesPerDay,
    completed: completedDays(s),
    reschedules,
    today: toISODate(now),
  });
}

export function masteryAll(s: AppState, now: Date): MasteryResult[] {
  // Exam-mode PBQ results count toward every objective the PBQ exercises.
  const exam = pbqOutcomes(s.pbqs, PBQ_BY_ID).filter((x) => x.mode === "exam");
  return BLUEPRINT.objectives.map((o) => {
    const lessonIds = LESSONS.filter((l) => l.objectiveIds.includes(o.id)).map((l) => l.id);
    const cardIds = new Set(FLASHCARDS.filter((f) => f.objectiveId === o.id).map((f) => f.id));
    return computeMastery({
      objectiveId: o.id,
      attempts: s.attempts,
      cards: Object.values(s.srs).filter((c) => cardIds.has(c.cardId)),
      reviews: s.reviewLog.filter((r) => r.objectiveId === o.id),
      lessonStarted: lessonIds.some((id) => s.lessons[id]),
      now,
      pbqs: exam.filter((x) => x.objectiveIds.includes(o.id)).map((x) => ({ fraction: x.fraction, at: x.submittedAt, first: x.first })),
    });
  });
}

export function masteryByDomain(results: MasteryResult[]) {
  return BLUEPRINT.domains.map((d) => ({
    domain: d,
    ...rollup(results.filter((r) => r.objectiveId.startsWith(d.id + "."))),
  }));
}

export function dueCardIds(s: AppState, now: Date): string[] {
  return Object.values(s.srs)
    .filter((c) => isDue(c, now))
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map((c) => c.cardId);
}

export function totalStudyMs(s: AppState, now: Date): number {
  return s.sessions.reduce(
    (sum, x) => sum + x.activeMs + (x.runningSince && !x.completedAt ? now.getTime() - new Date(x.runningSince).getTime() : 0),
    0,
  );
}

/** Consecutive study days (by completed sessions), allowing today to still be pending. */
export function streak(s: AppState, now: Date): number {
  const days = new Set(s.sessions.filter((x) => x.completedAt).map((x) => x.completedAt!.slice(0, 10)));
  const allowed = new Set(s.settings.studyDays);
  let d = toISODate(now);
  if (!days.has(d)) d = addDays(d, -1);
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const wd = new Date(d + "T12:00:00").getDay();
    if (days.has(d)) n++;
    else if (allowed.has(wd)) break;
    d = addDays(d, -1);
  }
  return n;
}

/** Minutes studied per day for the last `n` days, oldest first. */
export function minutesByDay(s: AppState, now: Date, n = 7): { date: string; minutes: number }[] {
  const today = toISODate(now);
  const out = Array.from({ length: n }, (_, i) => ({ date: addDays(today, i - (n - 1)), minutes: 0 }));
  const idx = new Map(out.map((o, i) => [o.date, i]));
  for (const x of s.sessions) {
    const i = idx.get(x.date);
    if (i !== undefined) out[i].minutes += Math.round(x.activeMs / 60_000);
  }
  return out;
}

export function daysUntilExam(s: AppState, now: Date): number {
  return daysBetween(toISODate(now), s.settings.examDate);
}

/** Objectives with at least one authored lesson, out of all objectives. */
export function curriculumCoverage() {
  const covered = new Set(LESSONS.flatMap((l) => l.subtopicIds));
  const total = BLUEPRINT.objectives.reduce((n, o) => n + o.subtopics.length, 0);
  return { covered: covered.size, total };
}

export function recentActivity(s: AppState, limit = 6) {
  type Item = { at: string; text: string };
  const items: Item[] = [];
  for (const x of s.sessions) if (x.completedAt) items.push({ at: x.completedAt, text: `Completed study day ${x.templateDay}` });
  const byDay = new Map<string, { n: number; c: number }>();
  for (const a of s.attempts) {
    const k = a.at.slice(0, 10);
    const v = byDay.get(k) ?? { n: 0, c: 0 };
    v.n++;
    if (a.correct) v.c++;
    byDay.set(k, v);
  }
  for (const [day, v] of byDay) items.push({ at: day + "T23:59:00.000Z", text: `Answered ${v.n} question(s), ${v.c} correct` });
  const reviews = new Map<string, number>();
  for (const r of s.reviewLog) reviews.set(r.at.slice(0, 10), (reviews.get(r.at.slice(0, 10)) ?? 0) + 1);
  for (const [day, n] of reviews) items.push({ at: day + "T23:58:00.000Z", text: `Reviewed ${n} flashcard(s)` });
  return items.sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, limit);
}

/** Submitted mock exams, oldest first, with raw results computed from the stored answers. */
export function examSittings(s: AppState): SittingSummary[] {
  const sat = new Set<string>();
  return s.exams
    .filter((x) => x.submittedAt !== null)
    .sort((a, b) => (a.submittedAt! < b.submittedAt! ? -1 : 1))
    .map((x) => {
      const r = scoreExam(x, QUESTION_BY_ID);
      const firstSitting = !sat.has(x.formId);
      sat.add(x.formId);
      return {
        attemptId: x.id,
        formId: x.formId,
        submittedAt: x.submittedAt!,
        total: r.overall.total,
        correct: r.overall.correct,
        pctCorrect: pct(r.overall.correct, r.overall.total) ?? 0,
        firstSitting,
      };
    });
}

/** The mock exam that is being sat right now, if any. The tutor stays off while there is one. */
export function examBeingSat(s: AppState, now: Date): ExamAttempt | undefined {
  return s.exams.find((x) => isBeingSat(x, now));
}

/** The readiness benchmark for mock exams (see lib/exams/results.ts for the rule). */
export function mockExamBenchmark(s: AppState): MockBenchmark {
  return mockBenchmark(examSittings(s), BLUEPRINT.maxQuestions);
}

/** Submitted PBQ attempts, oldest first, with results computed from the stored responses. */
export function pbqResults(s: AppState): PbqOutcome[] {
  return pbqOutcomes(s.pbqs, PBQ_BY_ID);
}

/** The readiness benchmark for PBQs (see lib/pbq/stats.ts for the rule). */
export function pbqReadiness(s: AppState): PbqBenchmark {
  return pbqBenchmark(pbqResults(s));
}

/** How long an exam-mode PBQ counts as being worked on after its last change. */
export const PBQ_EXAM_ACTIVE_MS = 20 * 60_000;

/**
 * An exam-mode PBQ that is being worked on now: unfinished and touched in the
 * last 20 minutes. The tutor stays off while there is one, because it could
 * give away what exam mode holds back. An abandoned attempt stops counting on
 * its own, so it cannot lock the tutor out for good.
 */
export function pbqExamInProgress(s: AppState, now: Date): PbqAttempt | undefined {
  return s.pbqs.find((x) => x.mode === "exam" && x.submittedAt === null && now.getTime() - new Date(x.updatedAt).getTime() < PBQ_EXAM_ACTIVE_MS);
}

/** True while a mock exam or an exam-mode PBQ is under way. */
export function assessmentInProgress(s: AppState, now: Date): boolean {
  return !!examBeingSat(s, now) || !!pbqExamInProgress(s, now);
}

/** How many objectives a remediation block that follows a mock exam drills. */
export const REMEDIATION_OBJECTIVES = 3;

export interface RemediationBasis {
  /** The sitting the objectives were read from; null when mastery scores were used instead. */
  sitting: { formId: string; title: string; submittedAt: string } | null;
  /** The form the day names, when it names one. */
  namedFormId: string | null;
  namedTitle: string | null;
  /** Why mastery scores were used: no mock exam has been submitted, or the sitting had no missed question. */
  fallback: "not-sat" | "no-misses" | null;
  targets: DrillTarget[];
}

/**
 * Which objectives a remediation day drills. They come from the mock exam the
 * day names: the objectives the results screen lists as weakest. When that
 * exam has not been sat, the latest sitting of any form is used; when there is
 * no sitting, or it had no miss, the lowest mastery scores are used instead.
 * `since` is when the study session began: answers given in it are left out
 * of the mastery scores, so the day's blocks all work on the same objectives.
 */
export function remediationBasis(s: AppState, formId: string | undefined, since: string, now: Date): RemediationBasis {
  const named = formId ? EXAM_FORM_BY_ID.get(formId) : undefined;
  const sitting = sittingToRemediate(s.exams, formId);
  const fromExam = sitting ? examTargets(QUESTIONS, weakestObjectives(scoreExam(sitting, QUESTION_BY_ID), REMEDIATION_OBJECTIVES)) : [];
  const base = { namedFormId: named?.id ?? null, namedTitle: named?.title ?? null };
  if (sitting && fromExam.length) {
    return { ...base, sitting: { formId: sitting.formId, title: EXAM_FORM_BY_ID.get(sitting.formId)?.title ?? sitting.formId, submittedAt: sitting.submittedAt! }, fallback: null, targets: fromExam };
  }
  const before = { ...s, attempts: s.attempts.filter((a) => a.at < since) };
  const targets = masteryTargets(QUESTIONS, masteryAll(before, now), BLUEPRINT.objectives.map((o) => o.id), REMEDIATION_OBJECTIVES);
  return { ...base, sitting: null, fallback: sitting ? "no-misses" : "not-sat", targets };
}

/** The questions of a remediation block of `minutes` minutes on the objectives of `basis`. */
export function remediationDrill(s: AppState, basis: RemediationBasis, minutes: number): Drill | null {
  return drill(QUESTIONS, s.attempts, basis.targets, remediationCount(minutes));
}

/** The weak-topic quiz that follows a drill: twelve questions on the same objectives, ones the drill did not use first. */
export function weakTopicQuiz(s: AppState, basis: RemediationBasis, since: string, total = 12): string[] {
  return weakTopicQuizIds(QUESTIONS, s.attempts, basis.targets.map((t) => t.objectiveId), total, since);
}

/** The mixed quiz of unseen questions (Day 60): twenty questions split over the domains by exam weight. */
export function mixedQuiz(s: AppState, total = 20): MixedQuiz {
  return mixedUnseenQuiz(QUESTIONS, s.attempts, BLUEPRINT.domains.map((d) => ({ id: d.id, weight: d.weight })), total);
}

/** The two halves of the diagnostic, in objective order: part 1 on Day 1, part 2 on Day 2. */
export function diagnosticQuestionIds(part: 1 | 2): string[] {
  const diag = QUESTIONS.filter((q) => q.pool === "diagnostic").sort((a, b) =>
    a.objectiveId === b.objectiveId ? a.id.localeCompare(b.id) : a.objectiveId.localeCompare(b.objectiveId, undefined, { numeric: true }),
  );
  const half = Math.ceil(diag.length / 2);
  return (part === 2 ? diag.slice(half) : diag.slice(0, half)).map((q) => q.id);
}

/**
 * The question set a study-day block serves, chosen from the state as it is
 * when the block opens. Null for a block that serves no question set.
 *
 *   diagnostic         half of the diagnostic pool
 *   lesson-check       the knowledge check of the lesson the block names
 *   cumulative         a quiz spread over the day's review objectives
 *   weak-topics        a quiz on the objectives the day's remediation block drilled
 *   mixed-unseen       unseen questions split over the domains by exam weight
 *   weakest-objective  a drill on the weakest of the day's review objectives
 *   exam-drill         a drill on the weakest objectives of a mock exam
 */
export type BlockQuestions =
  | { kind: "diagnostic" | "lesson-check" | "cumulative"; questionIds: string[] }
  | { kind: "weak-topics"; questionIds: string[]; basis: RemediationBasis }
  | { kind: "mixed-unseen"; questionIds: string[]; unseen: number }
  | { kind: "weakest-objective"; questionIds: string[]; plan: RemediationPlan | null }
  | { kind: "exam-drill"; questionIds: string[]; basis: RemediationBasis; drill: Drill | null };

export function blockQuestions(s: AppState, day: CurriculumDay, blockIndex: number, now: Date): BlockQuestions | null {
  const block = day.blocks[blockIndex];
  if (!block) return null;
  const since = activeSession(s)?.startedAt ?? now.toISOString();
  const reviewObjectives = day.reviewObjectiveIds.length ? day.reviewObjectiveIds : day.objectiveIds;
  if (block.kind === "diagnostic") return { kind: "diagnostic", questionIds: diagnosticQuestionIds(block.ref === "diag-2" ? 2 : 1) };
  if (block.kind === "remediation") {
    // A remediation block that names a mock exam drills that exam's weakest objectives. One that names none works from the day's review objectives.
    if (block.ref || !reviewObjectives.length) {
      const basis = remediationBasis(s, block.ref, since, now);
      const d = remediationDrill(s, basis, block.minutes);
      return { kind: "exam-drill", questionIds: d?.questionIds ?? [], basis, drill: d };
    }
    const plan = remediationPlan(QUESTIONS, s.attempts, masteryAll(s, now), reviewObjectives, remediationCount(block.minutes));
    return { kind: "weakest-objective", questionIds: plan?.questionIds ?? [], plan };
  }
  if (block.kind === "check") {
    if (block.ref === WEAK_TOPICS_REF) {
      const basis = remediationBasis(s, day.blocks.find((b) => b.kind === "remediation")?.ref, since, now);
      return { kind: "weak-topics", questionIds: weakTopicQuiz(s, basis, since), basis };
    }
    if (block.ref === MIXED_UNSEEN_REF) {
      const m = mixedQuiz(s);
      return { kind: "mixed-unseen", questionIds: m.questionIds, unseen: m.unseen };
    }
    // A check block that names a lesson is that lesson's knowledge check. One that names none is a cumulative quiz,
    // even on a day that also teaches a lesson (Day 50 teaches 5.6 and then closes Domain 5).
    const lesson = block.ref ? LESSON_BY_ID.get(block.ref) : undefined;
    if (lesson) return { kind: "lesson-check", questionIds: lesson.checks.map((c) => c.questionId) };
    const scope = cumulativeScope(day);
    return { kind: "cumulative", questionIds: cumulativeQuizIds(QUESTIONS, s.attempts, scope.objectiveIds, scope.total) };
  }
  return null;
}
