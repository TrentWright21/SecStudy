/** Read-only views computed from AppState. No stored or invented numbers. */
import type { AppState, ExamAttempt, PbqAttempt } from "./types";
import { BLUEPRINT, CURRICULUM, FLASHCARDS, LESSONS, PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { pbqBenchmark, pbqOutcomes, type PbqBenchmark, type PbqOutcome } from "@/lib/pbq/stats";
import { isBeingSat } from "@/lib/exams/attempt";
import { mockBenchmark, pct, scoreExam, type MockBenchmark, type SittingSummary } from "@/lib/exams/results";
import { buildSchedule, type Schedule } from "@/lib/scheduling/schedule";
import { addDays, daysBetween, toISODate } from "@/lib/scheduling/dates";
import { computeMastery, rollup, type MasteryResult } from "@/lib/mastery/mastery";
import { isDue } from "@/lib/srs/fsrs";
import { completedDays } from "./actions";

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
