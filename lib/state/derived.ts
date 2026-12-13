/** Read-only views computed from AppState. No stored or invented numbers. */
import type { AppState, ExamAttempt, PbqAttempt, QuestionAttempt } from "./types";
import { BLUEPRINT, CURRICULUM, EXAM_FORM_BY_ID, FLASHCARDS, LESSONS, LESSON_BY_ID, PBQ_BY_ID, PREREQUISITES, QUESTIONS, QUESTION_BY_ID, isPrerequisite } from "@/lib/content";
import { dailyReview, type DailyReview } from "@/lib/scheduling/daily-review";
import { deckCard, isCustomCardId } from "./cards";
import { pbqBenchmark, pbqOutcomes, type PbqBenchmark, type PbqOutcome } from "@/lib/pbq/stats";
import { isBeingSat } from "@/lib/exams/attempt";
import { mockBenchmark, pacing, pct, scoreExam, scoreExamPbqs, sittingToRemediate, weakestObjectives, type MockBenchmark, type SittingSummary } from "@/lib/exams/results";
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
import { addDays, daysBetween, localDate, toISODate } from "@/lib/scheduling/dates";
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

/** Mastery levels that mark an objective as weak once it has evidence. */
const WEAK_LEVELS = new Set<MasteryResult["level"]>(["learning", "developing", "review-needed"]);

export interface WeakArea {
  m: MasteryResult;
  /** The exam weight of the objective's domain, in percent. */
  weight: number;
  /** Diagnostic answers on this objective, when there are any. */
  diag?: { n: number; wrong: number };
  /** Gap size times the domain's weight; the list is sorted by it, largest first. */
  priority: number;
}

/**
 * Objectives the learner's own answers and reviews show as weak, most pressing
 * first. An objective is weak when its mastery level is learning, developing
 * or review-needed, or when it has no mastery evidence yet and a diagnostic
 * answer on it was wrong. The Weak Areas page and the Question Bank's
 * "weak topics" scope both read this list.
 */
export function weakAreas(s: AppState, now: Date): WeakArea[] {
  const diagMiss = new Map<string, { n: number; wrong: number }>();
  for (const a of s.attempts) {
    if (a.context !== "diagnostic") continue;
    const v = diagMiss.get(a.objectiveId) ?? { n: 0, wrong: 0 };
    v.n++;
    if (!a.correct) v.wrong++;
    diagMiss.set(a.objectiveId, v);
  }
  const weightOf = new Map<string, number>(BLUEPRINT.domains.map((d) => [d.id, d.weight]));
  return masteryAll(s, now)
    .map((m) => {
      const weight = weightOf.get(m.objectiveId[0]) ?? 0;
      const diag = diagMiss.get(m.objectiveId);
      const weak = WEAK_LEVELS.has(m.level) || (m.level === "not-started" || m.level === "introduced" ? !!diag && diag.wrong > 0 : false);
      const gap = m.score !== null ? 100 - m.score : diag ? (diag.wrong / diag.n) * 100 : 0;
      return { m, weight, diag, weak, priority: gap * weight };
    })
    .filter((r) => r.weak)
    .sort((a, b) => b.priority - a.priority)
    .map(({ m, weight, diag, priority }) => ({ m, weight, diag, priority }));
}

export function masteryByDomain(results: MasteryResult[]) {
  return BLUEPRINT.domains.map((d) => ({
    domain: d,
    ...rollup(results.filter((r) => r.objectiveId.startsWith(d.id + "."))),
  }));
}

/** Cards due now, earliest first: written cards and the learner's own. A schedule whose card no longer exists is skipped. */
export function dueCardIds(s: AppState, now: Date): string[] {
  return Object.values(s.srs)
    .filter((c) => isDue(c, now) && deckCard(s, c.cardId))
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map((c) => c.cardId);
}

/**
 * Flashcard recall over the last 30 days, for the readiness benchmark: reviews
 * of cards that had been reviewed before, counting the course's cards only.
 * `own` is how many reviews of the learner's own cards were left out.
 */
export function flashcardRetention(s: AppState, now: Date): { n: number; recall: number | null; own: number } {
  const recent = s.reviewLog.filter((r) => r.retrievability !== null && now.getTime() - new Date(r.at).getTime() < 30 * 86_400_000);
  const counted = recent.filter((r) => !isCustomCardId(r.cardId));
  return { n: counted.length, recall: counted.length ? counted.filter((r) => r.rating > 1).length / counted.length : null, own: recent.length - counted.length };
}

export function totalStudyMs(s: AppState, now: Date): number {
  return s.sessions.reduce(
    (sum, x) => sum + x.activeMs + (x.runningSince && !x.completedAt ? now.getTime() - new Date(x.runningSince).getTime() : 0),
    0,
  );
}

/** Consecutive study days (by completed sessions), allowing today to still be pending. */
export function streak(s: AppState, now: Date): number {
  const days = new Set(s.sessions.filter((x) => x.completedAt).map((x) => localDate(x.completedAt!)));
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

/**
 * Success on unseen questions: the average credit over first attempts at
 * questions on the exam objectives, outside the diagnostic. Answers to
 * prerequisite questions (Day 3) are on no exam objective, so they are left
 * out, as they are from mastery.
 */
export function firstAttemptSuccess(s: AppState): { n: number; accuracy: number | null } {
  const first = s.attempts.filter((a) => a.firstAttempt && a.context !== "diagnostic" && !isPrerequisite(a.objectiveId));
  return { n: first.length, accuracy: first.length ? first.reduce((sum, a) => sum + a.score, 0) / first.length : null };
}

export function daysUntilExam(s: AppState, now: Date): number {
  return daysBetween(toISODate(now), s.settings.examDate);
}

/** Objectives with at least one authored lesson, out of all objectives. */
export function curriculumCoverage() {
  // Prerequisite lessons teach no blueprint sub-topic, so they are not counted on either side.
  const covered = new Set(LESSONS.flatMap((l) => l.subtopicIds).filter((id) => !isPrerequisite(id)));
  const total = BLUEPRINT.objectives.reduce((n, o) => n + o.subtopics.length, 0);
  return { covered: covered.size, total };
}

/** The latest things recorded, newest first. `date` is the local date; `at` only orders the list. */
export function recentActivity(s: AppState, limit = 6) {
  type Item = { at: string; date: string; text: string };
  const items: Item[] = [];
  for (const x of s.sessions) {
    if (!x.completedAt) continue;
    const date = localDate(x.completedAt);
    items.push({ at: `${date} 3 ${x.completedAt}`, date, text: `Completed study day ${x.templateDay}` });
  }
  const byDay = new Map<string, { n: number; c: number }>();
  for (const a of s.attempts) {
    const k = localDate(a.at);
    const v = byDay.get(k) ?? { n: 0, c: 0 };
    v.n++;
    if (a.correct) v.c++;
    byDay.set(k, v);
  }
  for (const [day, v] of byDay) items.push({ at: `${day} 2`, date: day, text: `Answered ${v.n} question(s), ${v.c} correct` });
  const reviews = new Map<string, number>();
  for (const r of s.reviewLog) {
    const k = localDate(r.at);
    reviews.set(k, (reviews.get(k) ?? 0) + 1);
  }
  for (const [day, n] of reviews) items.push({ at: `${day} 1`, date: day, text: `Reviewed ${n} flashcard(s)` });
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

/**
 * The review questions for a day's review block (lib/scheduling/daily-review.ts), or null on a day that gets none.
 * Only a day that teaches a lesson gets them: the review and exam days have their own drills and quizzes on weak topics,
 * and the same questions would turn up twice in one day.
 */
export function dailyReviewFor(s: AppState, day: CurriculumDay, now: Date): DailyReview | null {
  if (!day.lessonIds.length || !day.blocks.some((b) => b.kind === "review" && !b.ref)) return null;
  const done = completedDays(s);
  const today = toISODate(now);
  // Lessons of earlier days that are finished. Today's own lesson has its check later in the day.
  const taught = new Map<string, { day: number; daysAgo: number }>();
  for (const d of CURRICULUM) {
    if (d.day === day.day || done[d.day] === undefined) continue;
    for (const id of d.lessonIds) taught.set(id, { day: d.day, daysAgo: Math.max(0, daysBetween(done[d.day], today)) });
  }
  // A cumulative quiz later the same day (Day 50) already covers its objectives.
  const cumulative = day.blocks.some((b) => b.kind === "check" && !(b.ref && LESSON_BY_ID.has(b.ref)));
  return dailyReview({
    day: day.day,
    questions: QUESTIONS,
    attempts: s.attempts,
    weak: weakAreas(s, now).map(({ m }) => ({ objectiveId: m.objectiveId, level: m.level, score: m.score, distinctQuestions: m.distinctQuestions, slipping: m.slipping })),
    planned: day.reviewObjectiveIds,
    taught,
    skipObjectiveIds: cumulative ? cumulativeScope(day).objectiveIds : [],
    prerequisiteIds: PREREQUISITES.map((p) => p.id),
    daysSince: (iso) => Math.max(0, daysBetween(localDate(iso), today)),
    since: activeSession(s)?.startedAt ?? now.toISOString(),
  });
}

export interface Calibration {
  /** One row per confidence level the learner can mark. */
  levels: { level: "low" | "medium" | "high"; n: number; correct: number }[];
  /** Answers given with no confidence marked. */
  unmarked: number;
  /** Answers marked "high" that were wrong: the ones most worth reviewing. */
  sureButWrong: QuestionAttempt[];
}

/** How often answers were right at each confidence level the learner marked. */
export function calibration(attempts: QuestionAttempt[]): Calibration {
  const levels = (["low", "medium", "high"] as const).map((level) => {
    const marked = attempts.filter((a) => a.confidence === level);
    return { level, n: marked.length, correct: marked.filter((a) => a.correct).length };
  });
  return { levels, unmarked: attempts.filter((a) => a.confidence === null).length, sureButWrong: attempts.filter((a) => a.confidence === "high" && !a.correct) };
}

export interface DiagnosticResult {
  /** Questions in the part looked at (both parts when none is named). */
  total: number;
  answered: number;
  correct: number;
  /** The latest diagnostic answer to each question, in the order the diagnostic serves them. */
  lines: QuestionAttempt[];
  byDomain: { domainId: string; total: number; answered: number; correct: number }[];
  byObjective: { objectiveId: string; total: number; answered: number; correct: number }[];
}

/** The diagnostic's result, read from the answers given in it. A question answered twice counts by its latest answer. */
export function diagnosticResult(s: AppState, part?: 1 | 2): DiagnosticResult {
  const ids = part ? diagnosticQuestionIds(part) : [...diagnosticQuestionIds(1), ...diagnosticQuestionIds(2)];
  const latest = new Map<string, QuestionAttempt>();
  for (const a of s.attempts) {
    if (a.context !== "diagnostic") continue;
    const seen = latest.get(a.questionId);
    if (!seen || a.at >= seen.at) latest.set(a.questionId, a);
  }
  const lines = ids.flatMap((id) => latest.get(id) ?? []);
  const questions = ids.flatMap((id) => QUESTION_BY_ID.get(id) ?? []);
  const tally = <K extends string>(key: K, of: (q: { domain: string; objectiveId: string }) => string) =>
    [...new Set(questions.map(of))].map((id) => {
      const mine = lines.filter((a) => of(QUESTION_BY_ID.get(a.questionId)!) === id);
      return { [key]: id, total: questions.filter((q) => of(q) === id).length, answered: mine.length, correct: mine.filter((a) => a.correct).length } as Record<K, string> & { total: number; answered: number; correct: number };
    });
  return {
    total: ids.length,
    answered: lines.length,
    correct: lines.filter((a) => a.correct).length,
    lines,
    byDomain: tally("domainId", (q) => q.domain),
    byObjective: tally("objectiveId", (q) => q.objectiveId),
  };
}

/** The kinds of flashcard the Day 59 sprint drills. */
export const SPRINT_CARD_KINDS = ["acronym", "port", "formula"] as const;

/**
 * Cards for the acronym, port and formula sprint: the cards of those kinds
 * that are in the deck, due ones first (longest overdue first), then the ones
 * with the weakest memory (lowest stability). Cards not yet in the deck are
 * left out: they belong to lessons that have not been finished.
 */
export function sprintCardIds(s: AppState, now: Date, limit = 40): string[] {
  const kinds = new Set<string>(SPRINT_CARD_KINDS);
  const inDeck = FLASHCARDS.filter((f) => kinds.has(f.kind)).flatMap((f) => s.srs[f.id] ?? []);
  const due = inDeck.filter((c) => isDue(c, now)).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.cardId.localeCompare(b.cardId)));
  const later = inDeck.filter((c) => !isDue(c, now)).sort((a, b) => a.stability - b.stability || a.cardId.localeCompare(b.cardId));
  return [...due, ...later].slice(0, limit).map((c) => c.cardId);
}

/** How many cards of the sprint's kinds exist, and how many of them are in the deck. */
export function sprintCardCounts(s: AppState): { written: number; inDeck: number } {
  const kinds = new Set<string>(SPRINT_CARD_KINDS);
  const cards = FLASHCARDS.filter((f) => kinds.has(f.kind));
  return { written: cards.length, inDeck: cards.filter((f) => s.srs[f.id]).length };
}

export interface SittingPace {
  attemptId: string;
  formId: string;
  title: string;
  submittedAt: string;
  correct: number;
  total: number;
  usedMs: number;
  limitMs: number;
  /** Time the performance-based questions were on screen. */
  pbqMs: number;
  /** Questions never opened. */
  notReached: number;
  expired: boolean;
}

/** How the time went on each submitted mock exam, oldest first. Used by the exam-day checklist. */
export function sittingPaces(s: AppState): SittingPace[] {
  return s.exams
    .filter((x) => x.submittedAt !== null)
    .sort((a, b) => (a.submittedAt! < b.submittedAt! ? -1 : 1))
    .map((x) => {
      const r = scoreExam(x, QUESTION_BY_ID);
      const pbqMs = scoreExamPbqs(x, PBQ_BY_ID).ms;
      return {
        attemptId: x.id,
        formId: x.formId,
        title: EXAM_FORM_BY_ID.get(x.formId)?.title ?? x.formId,
        submittedAt: x.submittedAt!,
        correct: r.overall.correct,
        total: r.overall.total,
        usedMs: r.timeUsedMs,
        limitMs: r.limitMs,
        pbqMs,
        notReached: pacing(r, pbqMs).notReached,
        expired: r.expired,
      };
    });
}

/** The study day whose remediation block drills the given mock exam form, if the plan has one. */
export function remediationDayOf(formId: string): number | undefined {
  return CURRICULUM.find((d) => d.blocks.some((b) => b.kind === "remediation" && b.ref === formId))?.day;
}
