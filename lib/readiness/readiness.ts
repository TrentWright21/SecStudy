/**
 * Figures for the Exam Readiness page. Pure: every value is computed from the
 * stored state, the plan in Settings and the clock passed in.
 *
 * Nothing here is a chance of passing or a scaled score. The page's overall
 * indicator is a count of benchmarks met, the benchmarks are this app's own
 * conservative checks (not CompTIA criteria), and the lists of areas and
 * actions are chosen by the fixed rules written in each function's comment.
 */
import type { AppState, QuestionAttempt } from "@/lib/state/types";
import { BLUEPRINT, CURRICULUM, EXAM_FORMS, EXAM_FORM_BY_ID, LESSONS, LESSON_BY_ID, OBJECTIVE_BY_ID, QUESTION_BY_ID, isPrerequisite } from "@/lib/content";
import { completedDays } from "@/lib/state/actions";
import {
  daysUntilExam,
  dueCardIds,
  examSittings,
  firstAttemptSuccess,
  flashcardRetention,
  masteryAll,
  masteryByDomain,
  mockExamBenchmark,
  pbqReadiness,
  weakAreas,
} from "@/lib/state/derived";
import { MASTERY_LABEL, type MasteryLevel, type MasteryResult } from "@/lib/mastery/mastery";
import { pct, scoreExam, sittingToRemediate, weakestObjectives } from "@/lib/exams/results";
import { addDays, localDate, toISODate } from "@/lib/scheduling/dates";
import { completionEstimate, objectiveName, weekStartOf, type CompletionEstimate } from "@/lib/analytics/analytics";

export type Verdict = "met" | "not-met" | "no-data";

/** The thresholds the benchmarks use. They are this app's own conservative choices. */
export const READINESS_RULES = {
  /** Different practice questions answered on an objective before its evidence counts as enough. */
  evidenceQuestions: 6,
  /** No domain may be below this mastery percentage. */
  domainPct: 80,
  /** Flashcard recall over the last 30 days, repeat reviews only. */
  recallPct: 85,
  /** Credit on first attempts at questions, outside the diagnostic ... */
  unseenPct: 85,
  /** ... over at least this many first attempts. */
  unseenMin: 100,
  /** Objectives named from the latest mock exam (the same number a remediation day drills). */
  examObjectives: 3,
} as const;

// --------------------------------------------------------------- benchmarks

export type BenchmarkId = "evidence" | "domains" | "mock" | "pbq" | "recall" | "unseen";

export interface Benchmark {
  id: BenchmarkId;
  verdict: Verdict;
  /** A few words naming the benchmark, for the overall indicator. */
  short: string;
  title: string;
  detail: string;
}

/**
 * The six readiness benchmarks, in the order they are shown. Each is met, not
 * met, or not measurable yet (too little of the learner's own work to say).
 */
export function readinessBenchmarks(s: AppState, now: Date): Benchmark[] {
  const mastery = masteryAll(s, now);
  const domains = masteryByDomain(mastery);
  const evidenced = mastery.filter((m) => m.distinctQuestions >= READINESS_RULES.evidenceQuestions).length;
  const total = mastery.length;

  // Mock exams: first sittings of full-length forms from the reserved pool (retakes do not count).
  const mock = mockExamBenchmark(s);
  // PBQs: exam-mode attempts at PBQs never submitted before, in any mode.
  const pbq = pbqReadiness(s);

  const lowDomains = domains.filter((d) => d.score !== null && d.score < READINESS_RULES.domainPct);
  const scoredDomains = domains.filter((d) => d.score !== null);

  // Flashcard retention: the course's cards only. Reviews of the learner's own cards are left out.
  const retention = flashcardRetention(s, now);
  const recall = retention.recall;
  const ownNote = retention.own > 0 ? ` Reviews of your own cards (${retention.own}) are not counted.` : "";

  // Unseen-question success: first attempts at exam-objective questions only, outside the diagnostic.
  const first = firstAttemptSuccess(s);
  const firstAcc = first.accuracy;

  return [
    {
      id: "evidence",
      short: "Evidence on every objective",
      verdict: evidenced === total ? "met" : evidenced === 0 ? "no-data" : "not-met",
      title: "Every objective studied with enough evidence",
      detail: `${evidenced} of ${total} objectives have ${READINESS_RULES.evidenceQuestions}+ distinct practice questions answered (diagnostic excluded).`,
    },
    {
      id: "domains",
      short: "Every domain at 80%",
      verdict: scoredDomains.length < 5 ? "no-data" : lowDomains.length ? "not-met" : "met",
      title: `No domain below ${READINESS_RULES.domainPct}% mastery`,
      detail:
        scoredDomains.length < 5
          ? `${scoredDomains.length} of 5 domains have mastery evidence so far.`
          : lowDomains.length
            ? `Below ${READINESS_RULES.domainPct}%: ${lowDomains.map((d) => `${d.domain.id}.0 (${d.score}%)`).join(", ")}.`
            : `All five domains are at or above ${READINESS_RULES.domainPct}%.`,
    },
    {
      id: "mock",
      short: "Mock exams",
      verdict: mock.verdict,
      title: `${mock.threshold}%+ fully correct on ${mock.needed} of your ${mock.window} most recent full-length mock exams`,
      detail:
        mock.recent.length === 0
          ? "No full-length mock exam submitted yet. They are scheduled for days 52, 55 and 58, and are on the Practice Exams page."
          : `First sittings only, newest first: ${mock.recent.map((x) => `${x.pctCorrect}% (${x.correct} of ${x.total})`).join(", ")}. ${mock.reached} reached ${mock.threshold}%.` +
            (mock.recent.length < mock.needed ? ` At least ${mock.needed} sittings are needed.` : ""),
    },
    {
      id: "pbq",
      short: "Performance-based questions",
      verdict: pbq.verdict,
      title: `${pbq.thresholdPct}%+ average on ${pbq.minPbqs} or more performance-based questions (PBQs) in exam mode`,
      detail:
        pbq.counted === 0
          ? "No exam-mode PBQ submitted yet. Exam-mode sets are scheduled for days 51, 54, 56 and 57, each mock exam opens with three, and the PBQ page has the rest."
          : `First attempts in exam mode only: ${pbq.averagePct}% average across ${pbq.counted} PBQ(s).` +
            (pbq.counted < pbq.minPbqs ? ` At least ${pbq.minPbqs} are needed.` : "") +
            " Partial credit follows this app's own rules, because CompTIA does not publish how PBQs are scored.",
    },
    {
      id: "recall",
      short: "Flashcard recall",
      verdict: recall === null ? "no-data" : recall * 100 >= READINESS_RULES.recallPct ? "met" : "not-met",
      title: `Good flashcard retention (${READINESS_RULES.recallPct}%+ recalled in the last 30 days)`,
      detail:
        (recall === null
          ? "No repeat reviews of the course's cards in the last 30 days. A card's first review does not count, because there is nothing to recall yet."
          : `${Math.round(recall * 100)}% of ${retention.n} reviews were recalled (rated Hard, Good or Easy).`) + ownNote,
    },
    {
      id: "unseen",
      short: "Unseen questions",
      verdict: firstAcc === null ? "no-data" : first.n >= READINESS_RULES.unseenMin && firstAcc * 100 >= READINESS_RULES.unseenPct ? "met" : "not-met",
      title: `Success on unseen questions (${READINESS_RULES.unseenPct}%+ over ${READINESS_RULES.unseenMin}+ first attempts)`,
      detail: firstAcc === null ? "No first attempts outside the diagnostic yet." : `${Math.round(firstAcc * 100)}% across ${first.n} first attempt(s).`,
    },
  ];
}

// ------------------------------------------------------------------ overall

export interface OverallReadiness {
  total: number;
  met: number;
  notMet: number;
  noData: number;
  /** all-met only when every benchmark is met; nothing-yet when none can be measured. */
  state: "nothing-yet" | "in-progress" | "all-met";
  headline: string;
  detail: string;
}

/**
 * The page's overall indicator: how many benchmarks are met. It is a count of
 * checks on the learner's own work and deliberately nothing more. It is not a
 * score, a probability or a prediction, and the wording says so.
 */
export function overallReadiness(benchmarks: Benchmark[]): OverallReadiness {
  const total = benchmarks.length;
  const met = benchmarks.filter((b) => b.verdict === "met").length;
  const notMet = benchmarks.filter((b) => b.verdict === "not-met").length;
  const noData = total - met - notMet;
  const state = met === total ? "all-met" : met === 0 && notMet === 0 ? "nothing-yet" : "in-progress";
  const headline = state === "all-met" ? `All ${total} benchmarks met` : `${met} of ${total} benchmarks met`;
  const parts = [notMet ? `${notMet} not met` : "", noData ? `${noData} not measurable yet` : ""].filter(Boolean).join(", ");
  const detail =
    state === "all-met"
      ? "Every check on this page is met on your own work. That is this app's conservative measure of preparation; it does not predict a result."
      : state === "nothing-yet"
        ? "None of the benchmarks can be measured yet. Each needs more of your own work before it says anything."
        : `${parts}. A benchmark that is not measurable yet needs more of your own work before it says anything.`;
  return { total, met, notMet, noData, state, headline, detail };
}

// ------------------------------------------------------- practice exam average

/**
 * The average share of questions fully correct over first sittings of
 * full-length mock exams: the same sittings the mock exam benchmark looks at,
 * because a repeat of a form is no longer unseen. A raw percentage, never a
 * scaled score.
 */
export function practiceExamAverage(s: AppState): { sittings: number; pct: number | null } {
  const first = examSittings(s).filter((x) => x.firstSitting && x.total === BLUEPRINT.maxQuestions);
  if (first.length === 0) return { sittings: 0, pct: null };
  return { sittings: first.length, pct: Math.round((first.reduce((sum, x) => sum + x.correct / x.total, 0) / first.length) * 100) };
}

// ------------------------------------------------------------------ domains

/** The latest submitted full-length sitting of any form, with its result. Repeats count here: this is the most recent evidence, not the benchmark. */
function latestSitting(s: AppState) {
  const full = s.exams.filter((x) => x.submittedAt !== null && x.questionIds.length === BLUEPRINT.maxQuestions);
  const a = sittingToRemediate(full);
  if (!a) return null;
  return { attempt: a, title: EXAM_FORM_BY_ID.get(a.formId)?.title ?? a.formId, date: localDate(a.submittedAt!), result: scoreExam(a, QUESTION_BY_ID) };
}

export interface DomainReadiness {
  domainId: string;
  name: string;
  weight: number;
  /** Evidence-weighted mastery, or null with no evidence. */
  score: number | null;
  /** Objectives with a mastery score, with enough evidence, and in all. */
  scored: number;
  evidenced: number;
  objectives: number;
  /** This domain's questions in the latest submitted mock exam. */
  exam: { correct: number; total: number; pct: number } | null;
  /** Against the "no domain below 80%" benchmark. */
  verdict: Verdict;
}

export interface DomainSummary {
  rows: DomainReadiness[];
  /** The sitting the exam column comes from. */
  exam: { title: string; date: string } | null;
}

export function domainReadiness(s: AppState, now: Date): DomainSummary {
  const mastery = masteryAll(s, now);
  const latest = latestSitting(s);
  const rows = masteryByDomain(mastery).map((d): DomainReadiness => {
    const own = mastery.filter((m) => m.objectiveId.startsWith(d.domain.id + "."));
    const tally = latest?.result.byDomain.find((x) => x.domainId === d.domain.id);
    return {
      domainId: d.domain.id,
      name: d.domain.name,
      weight: d.domain.weight,
      score: d.score,
      scored: d.covered,
      evidenced: own.filter((m) => m.distinctQuestions >= READINESS_RULES.evidenceQuestions).length,
      objectives: d.total,
      exam: tally && tally.total > 0 ? { correct: tally.correct, total: tally.total, pct: pct(tally.correct, tally.total) ?? 0 } : null,
      verdict: d.score === null ? "no-data" : d.score >= READINESS_RULES.domainPct ? "met" : "not-met",
    };
  });
  return { rows, exam: latest ? { title: latest.title, date: latest.date } : null };
}

// --------------------------------------------------------------- objectives

/** The study days that teach an objective: days whose lesson is filed under it. (Day 50 lists all of domain 5 for its quiz, but its lesson teaches 5.6 only.) */
function lessonDaysOf(objectiveId: string): number[] {
  return CURRICULUM.filter((d) => d.lessonIds.some((id) => LESSON_BY_ID.get(id)?.objectiveIds.includes(objectiveId))).map((d) => d.day);
}

/** Objectives whose lesson days are all completed. */
export function taughtObjectiveIds(s: AppState): Set<string> {
  const done = completedDays(s);
  const out = new Set<string>();
  for (const o of BLUEPRINT.objectives) {
    const days = lessonDaysOf(o.id);
    if (days.length > 0 && days.every((d) => done[d] !== undefined)) out.add(o.id);
  }
  return out;
}

export interface ObjectiveReadiness {
  objectiveId: string;
  title: string;
  domainId: string;
  level: MasteryLevel;
  score: number | null;
  distinctQuestions: number;
  /** Enough different questions answered for the evidence benchmark. */
  evidenced: boolean;
  /** Every study day that teaches it is completed. */
  taught: boolean;
  /** The study days that teach it. */
  days: number[];
}

/** One row per objective, in blueprint order. */
export function objectiveReadiness(s: AppState, now: Date): ObjectiveReadiness[] {
  const taught = taughtObjectiveIds(s);
  return masteryAll(s, now).map((m) => ({
    objectiveId: m.objectiveId,
    title: objectiveName(m.objectiveId),
    domainId: OBJECTIVE_BY_ID.get(m.objectiveId)!.domain,
    level: m.level,
    score: m.score,
    distinctQuestions: m.distinctQuestions,
    evidenced: m.distinctQuestions >= READINESS_RULES.evidenceQuestions,
    taught: taught.has(m.objectiveId),
    days: lessonDaysOf(m.objectiveId),
  }));
}

// ----------------------------------------------------------------- coverage

export interface CoverageSummary {
  daysCompleted: number;
  totalDays: number;
  lessonsCompleted: number;
  totalLessons: number;
  objectivesTaught: number;
  objectivesEvidenced: number;
  totalObjectives: number;
  /** Calendar days from today to the exam date; negative once it has passed. */
  daysToExam: number;
  examDate: string;
  estimate: CompletionEstimate;
}

/** How much of the course is done. Lessons counted are the exam lessons; Day 3's prerequisite lesson is on no objective. */
export function coverageSummary(s: AppState, now: Date): CoverageSummary {
  const estimate = completionEstimate(s, now);
  const examLessons = LESSONS.filter((l) => !l.objectiveIds.some(isPrerequisite) && l.objectiveIds.length > 0);
  const rows = objectiveReadiness(s, now);
  return {
    daysCompleted: estimate.completedDays,
    totalDays: estimate.totalDays,
    lessonsCompleted: examLessons.filter((l) => s.lessons[l.id]?.completedAt).length,
    totalLessons: examLessons.length,
    objectivesTaught: rows.filter((r) => r.taught).length,
    objectivesEvidenced: rows.filter((r) => r.evidenced).length,
    totalObjectives: rows.length,
    daysToExam: daysUntilExam(s, now),
    examDate: s.settings.examDate,
    estimate,
  };
}

// -------------------------------------------------------------------- trend

export interface WeekAccuracy {
  /** The Monday that starts the week. */
  weekStart: string;
  /** First attempts in the week, and the credit earned on them as a whole percentage (null with none). */
  n: number;
  pct: number | null;
}

/** First attempts as the unseen-question benchmark counts them: on exam objectives, outside the diagnostic. */
function unseenAttempts(s: AppState): QuestionAttempt[] {
  return s.attempts.filter((a) => a.firstAttempt && a.context !== "diagnostic" && !isPrerequisite(a.objectiveId));
}

/**
 * Credit on first attempts, week by week, from the week of the first such
 * answer to this week. A week with no first attempt has no percentage: the
 * line breaks there instead of joining across it.
 */
export function unseenByWeek(s: AppState, now: Date): WeekAccuracy[] {
  const attempts = unseenAttempts(s);
  if (attempts.length === 0) return [];
  const byWeek = new Map<string, { n: number; score: number }>();
  for (const a of attempts) {
    const k = weekStartOf(localDate(a.at));
    const v = byWeek.get(k) ?? { n: 0, score: 0 };
    v.n++;
    v.score += a.score;
    byWeek.set(k, v);
  }
  const first = [...byWeek.keys()].sort()[0];
  const last = weekStartOf(toISODate(now));
  const out: WeekAccuracy[] = [];
  for (let w = first, i = 0; w <= last && i < 60; w = addDays(w, 7), i++) {
    const v = byWeek.get(w);
    out.push({ weekStart: w, n: v?.n ?? 0, pct: v ? Math.round((v.score / v.n) * 100) : null });
  }
  return out;
}

// -------------------------------------------------------------- study areas

/** Why the Weak Areas rule lists an objective that has a mastery score, in one sentence. */
function masteryReason(m: MasteryResult): string {
  const score = `Mastery is ${m.score}%`;
  if (m.level === "review-needed") {
    const why = m.reasons.filter((r) => /dropped below|No correct answer in|Recent accuracy/.test(r)).join(" ");
    return `${score}, marked for review. ${why}`.trim();
  }
  // The level is held at Developing until enough different questions are answered, whatever the score.
  if (m.level === "developing" && (m.score ?? 0) >= 75) return `${score}, but on ${m.distinctQuestions} different questions; ${READINESS_RULES.evidenceQuestions} are needed before it counts as proficient.`;
  return `${score} (${MASTERY_LABEL[m.level].toLowerCase()}).`;
}

export interface StudyArea {
  objectiveId: string;
  title: string;
  domainId: string;
  level: MasteryLevel;
  score: number | null;
  /** Why it is listed, in the learner's own figures. */
  reasons: string[];
  /** The lesson to reread, when one teaches it. */
  lessonId: string | null;
}

/**
 * Objectives that need more study, most pressing first. An objective is
 * listed for any of three reasons, and each reason is stated:
 *  1. the Weak Areas rule lists it (mastery below proficient, or a wrong
 *     diagnostic answer with no practice since);
 *  2. it is one of the three objectives missed most in the latest mock exam
 *     (the same three a remediation day drills);
 *  3. every study day that teaches it is done, but fewer than six different
 *     practice questions on it have been answered.
 * Weak areas come first in their own order (gap times domain weight), then
 * the mock exam's, then thin evidence by domain weight.
 */
export function studyAreas(s: AppState, now: Date): StudyArea[] {
  const mastery = new Map<string, MasteryResult>(masteryAll(s, now).map((m) => [m.objectiveId, m]));
  const areas = new Map<string, StudyArea>();
  const area = (id: string): StudyArea => {
    let a = areas.get(id);
    if (!a) {
      const m = mastery.get(id)!;
      a = {
        objectiveId: id,
        title: objectiveName(id),
        domainId: OBJECTIVE_BY_ID.get(id)!.domain,
        level: m.level,
        score: m.score,
        reasons: [],
        lessonId: LESSONS.find((l) => l.objectiveIds.includes(id))?.id ?? null,
      };
      areas.set(id, a);
    }
    return a;
  };

  for (const w of weakAreas(s, now)) {
    const a = area(w.m.objectiveId);
    // Below "learning" there are too few answers for a mastery figure worth quoting; the diagnostic line says why it is listed.
    if (w.m.score !== null && w.m.level !== "introduced" && w.m.level !== "not-started") a.reasons.push(masteryReason(w.m));
    if (w.diag && w.diag.wrong > 0) a.reasons.push(`Diagnostic: ${w.diag.wrong} of ${w.diag.n} answered incorrectly.`);
  }

  const latest = latestSitting(s);
  if (latest) {
    for (const o of weakestObjectives(latest.result, READINESS_RULES.examObjectives)) {
      area(o.objectiveId).reasons.push(`${latest.title}: ${o.missed} of ${o.total} questions missed.`);
    }
  }

  const weight = new Map<string, number>(BLUEPRINT.domains.map((d) => [d.id, d.weight]));
  const thin = objectiveReadiness(s, now)
    .filter((r) => r.taught && !r.evidenced)
    .sort((a, b) => (weight.get(b.domainId) ?? 0) - (weight.get(a.domainId) ?? 0) || a.distinctQuestions - b.distinctQuestions);
  for (const r of thin) {
    area(r.objectiveId).reasons.push(`Taught, but only ${r.distinctQuestions} of the ${READINESS_RULES.evidenceQuestions} different questions needed are answered.`);
  }

  // A Map keeps insertion order, which is the priority order described above.
  return [...areas.values()];
}

// ------------------------------------------------------------------ actions

export interface ReadinessAction {
  id: string;
  text: string;
  link?: { href: string; label: string };
}

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const isAre = (n: number) => (n === 1 ? "is" : "are");

/**
 * What to do before exam day, chosen by fixed rules from the figures on the
 * page and listed in a fixed order: the plan first, then one action for each
 * benchmark that is not met or not measurable yet, then the flashcards due.
 * No action promises a result.
 */
export function recommendedActions(s: AppState, now: Date): ReadinessAction[] {
  const out: ReadinessAction[] = [];
  const benchmarks = new Map(readinessBenchmarks(s, now).map((b) => [b.id, b]));
  const cov = coverageSummary(s, now);
  const est = cov.estimate;
  const areas = studyAreas(s, now);
  const rows = objectiveReadiness(s, now);

  // The plan.
  if (est.remainingDays > 0) {
    if (cov.daysToExam <= 0) {
      out.push({
        id: "plan",
        text: `Your exam date has arrived with ${plural(est.remainingDays, "study day")} not done. If the exam was moved, set the new date so the plan can be laid out again.`,
        link: { href: "/settings", label: "Change the exam date" },
      });
    } else if (est.plan.overloaded) {
      out.push({
        id: "plan",
        text: `The plan no longer fits one session a day: ${plural(est.remainingDays, "study day")} ${isAre(est.remainingDays)} left before the exam. Add study days or move the exam date, or expect days with two sessions.`,
        link: { href: "/settings", label: "Adjust the plan" },
      });
    } else {
      out.push({
        id: "plan",
        text: `Finish the course: ${plural(est.remainingDays, "study day")} ${isAre(est.remainingDays)} left of ${est.totalDays}. Several benchmarks cannot be met until the later days are done.`,
        link: { href: "/today", label: "Today's session" },
      });
    }
  }

  // Evidence on objectives already taught.
  const thin = rows.filter((r) => r.taught && !r.evidenced);
  if (benchmarks.get("evidence")!.verdict !== "met" && thin.length > 0) {
    const ids = thin.slice(0, 5).map((r) => r.objectiveId);
    out.push({
      id: "evidence",
      text: `Answer more practice questions on ${plural(thin.length, "objective")} you have been taught but answered fewer than ${READINESS_RULES.evidenceQuestions} different questions on: ${ids.join(", ")}${thin.length > ids.length ? " and others" : ""}.`,
      link: { href: `/questions?objective=${ids[0]}`, label: `Quiz on ${ids[0]}` },
    });
  }

  // Domains below the line.
  const low = masteryByDomain(masteryAll(s, now))
    .filter((d) => d.score !== null && d.score < READINESS_RULES.domainPct)
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0));
  if (low.length > 0) {
    const first = areas.find((a) => a.domainId === low[0].domain.id);
    out.push({
      id: "domains",
      text: `Raise ${low.map((d) => `domain ${d.domain.id}.0 (${d.score}%)`).join(", ")} to ${READINESS_RULES.domainPct}% mastery. Start with the weakest objectives in it.`,
      link: first ? { href: `/questions?objective=${first.objectiveId}`, label: `Quiz on ${first.objectiveId}` } : { href: "/weak-areas", label: "Weak Areas" },
    });
  }

  // Mock exams.
  const mock = mockExamBenchmark(s);
  if (mock.verdict !== "met") {
    const sat = new Set(examSittings(s).map((x) => x.formId));
    const unsat = EXAM_FORMS.filter((f) => !sat.has(f.id));
    // Before Day 51 is done the mock exams are still ahead in the plan, so there is nothing to act on yet.
    const reached = est.completedDays >= 51 || sat.size > 0;
    if (reached && unsat.length > 0) {
      out.push({
        id: "mock",
        text:
          mock.recent.length === 0
            ? `Sit a full-length mock exam under exam conditions. ${mock.needed} first sittings at ${mock.threshold}% or more are needed.`
            : `Review the misses from your latest mock exam, then sit ${unsat[0].title}, which you have not seen. ${mock.reached} of the ${mock.needed} sittings needed at ${mock.threshold}% ${isAre(mock.reached)} in.`,
        link: { href: "/exams", label: "Practice Exams" },
      });
    } else if (reached) {
      out.push({
        id: "mock",
        text: `All ${EXAM_FORMS.length} mock exams have been sat once, so no unseen form is left and this benchmark cannot change. Use the review of each sitting to study what was missed.`,
        link: { href: "/exams", label: "Practice Exams" },
      });
    }
  }

  // PBQs. The exam-mode sets start on Day 51; before then, and with none attempted, they are still ahead in the plan.
  const pbq = pbqReadiness(s);
  if (pbq.verdict !== "met" && (est.completedDays >= 50 || pbq.counted > 0)) {
    out.push({
      id: "pbq",
      text:
        pbq.counted < pbq.minPbqs
          ? `Do ${plural(pbq.minPbqs - pbq.counted, "more PBQ")} in exam mode. Only the first attempt at a PBQ counts, so pick ones you have not opened.`
          : `Your exam-mode PBQ average is ${pbq.averagePct}%, under ${pbq.thresholdPct}%. Read the review of each PBQ you lost points on, then try ones you have not opened.`,
      link: { href: "/pbq", label: "Performance-based questions" },
    });
  }

  // Flashcards: recall, and whatever is due.
  const due = dueCardIds(s, now).length;
  const recall = benchmarks.get("recall")!;
  if (recall.verdict === "not-met") {
    out.push({
      id: "recall",
      text: `Flashcard recall is under ${READINESS_RULES.recallPct}%. Review every day so cards come back before they fade${due ? `; ${plural(due, "card")} ${isAre(due)} due now` : ""}.`,
      link: { href: "/flashcards", label: "Flashcards" },
    });
  } else if (due > 0) {
    out.push({ id: "recall", text: `Review the ${plural(due, "flashcard")} due now.`, link: { href: "/flashcards", label: "Flashcards" } });
  }

  // Unseen questions.
  const first = firstAttemptSuccess(s);
  const unseen = benchmarks.get("unseen")!;
  if (unseen.verdict !== "met" && first.n > 0) {
    out.push({
      id: "unseen",
      text:
        first.n < READINESS_RULES.unseenMin
          ? `Answer questions you have not seen before: ${first.n} of the ${READINESS_RULES.unseenMin} first attempts needed ${isAre(first.n)} in.`
          : `Credit on first attempts is ${Math.round((first.accuracy ?? 0) * 100)}%, under ${READINESS_RULES.unseenPct}%. Work on the areas listed below, then test yourself on questions you have not seen.`,
      link: { href: "/questions?show=unseen", label: "Unseen questions" },
    });
  }

  if (out.length === 0) {
    out.push({
      id: "maintain",
      text: "Every benchmark is met and nothing is due. Keep reviewing flashcards as they come due and reread your notes on the areas you found hardest. The benchmarks describe your work so far, not the exam.",
      link: { href: "/weak-areas", label: "Weak Areas" },
    });
  }
  return out;
}
