/**
 * The weekly progress report. Pure, like the rest of lib/analytics: figures
 * for one Monday-to-Sunday week, and sentences chosen by fixed rules from
 * those figures. No sentence is written by a model and none states anything
 * the stored record does not show. The thresholds used are listed in
 * REPORT_RULES and printed under the report on the page.
 */
import type { AppState } from "@/lib/state/types";
import { calibration, dueCardIds, scheduleFor, weakAreas } from "@/lib/state/derived";
import { MASTERY_LABEL } from "@/lib/mastery/mastery";
import { addDays, parseISODate, toISODate } from "@/lib/scheduling/dates";
import {
  accuracyByObjective,
  completionsByDate,
  dailyCompletion,
  examTrend,
  flashcardReviews,
  objectiveName,
  overallAccuracy,
  pbqTrend,
  scopedAttempts,
  studyMinutesByDay,
  weekStartOf,
  type AnalyticsWindow,
} from "./analytics";

export const REPORT_RULES = {
  /** An objective is a weak area of the week with at least this many answers ... */
  weakMinAnswers: 3,
  /** ... and credit under this percentage. */
  weakBelowPct: 70,
  weakLimit: 3,
  /** Question accuracy is listed as an achievement from this many answers at this percentage. */
  accuracyMinAnswers: 20,
  accuracyPct: 80,
  /** Flashcard recall is judged from this many repeat reviews, against the readiness benchmark. */
  recallMinReviews: 20,
  recallPct: 85,
  /** A mock exam or exam-mode PBQ average is an achievement from these percentages (the readiness benchmarks' own). */
  examPct: 85,
  pbqPct: 80,
  /** A backlog of due cards is called out from this many. */
  dueBacklog: 30,
  /** Answers marked high confidence and wrong are called out from this many. */
  sureButWrong: 3,
  /** Missed planned days suggest changing the study days from this many. */
  missedDays: 2,
} as const;

export interface ReportLine {
  text: string;
  link?: { href: string; label: string };
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  /** Last date counted: the week's Sunday, or today while the week is running. */
  through: string;
  inProgress: boolean;
  /** True when nothing at all was recorded in the week. */
  empty: boolean;
  figures: {
    minutes: number;
    plannedMinutes: number;
    /** Planned study dates so far, not counting today while no study day has been completed on it. */
    plannedDates: number;
    /** Of those, dates with anything recorded. */
    studiedDates: number;
    /** Template days completed in the week. */
    daysCompleted: number[];
    answers: number;
    accuracyPct: number | null;
    reviews: number;
    repeatReviews: number;
    recallPct: number | null;
    exams: { title: string; pct: number | null; correct: number; total: number; firstSitting: boolean }[];
    pbqs: number;
    pbqAveragePct: number | null;
  };
  achievements: ReportLine[];
  missedGoals: ReportLine[];
  weakAreas: ReportLine[];
  adjustments: ReportLine[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Mon Jan 4": fixed wording, so the report reads the same in every browser language. */
export function shortDay(date: string): string {
  const d = parseISODate(date);
  return `${WEEKDAYS[d.getDay()]} ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** The report for the week `weeksBack` weeks before this one (0 = this week so far, 1 = last week). */
export function weeklyReport(s: AppState, now: Date, weeksBack = 0): WeeklyReport {
  const today = toISODate(now);
  const weekStart = addDays(weekStartOf(today), -7 * weeksBack);
  const weekEnd = addDays(weekStart, 6);
  const through = weekEnd < today ? weekEnd : today;
  const inProgress = weekEnd >= today;
  const dates: string[] = [];
  for (let d = weekStart; d <= through; d = addDays(d, 1)) dates.push(d);
  const w: AnalyticsWindow = { from: weekStart, to: through, dates };
  const R = REPORT_RULES;

  const daily = dailyCompletion(s, now, w);
  const plannedDays = daily.days.filter((d) => d.planned && d.status !== "pending");
  const missed = plannedDays.filter((d) => d.status === "missed");
  const started = plannedDays.filter((d) => d.status === "studied");
  const minutes = studyMinutesByDay(s, now, w, null).reduce((sum, d) => sum + d.minutes, 0);
  const plannedMinutes = plannedDays.length * s.settings.minutesPerDay;
  const done = completionsByDate(s);
  const daysCompleted = dates.flatMap((d) => done.get(d) ?? []);
  const attempts = scopedAttempts(s, w, null);
  const accuracy = overallAccuracy(attempts);
  const reviews = flashcardReviews(s, w, null);
  const exams = examTrend(s, w, null);
  const pbqs = pbqTrend(s, w, null);
  const examPbqs = pbqs.filter((p) => p.mode === "exam");
  const average = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) : null);

  const figures: WeeklyReport["figures"] = {
    minutes,
    plannedMinutes,
    plannedDates: plannedDays.length,
    studiedDates: plannedDays.filter((d) => d.status !== "missed").length,
    daysCompleted,
    answers: accuracy.n,
    accuracyPct: accuracy.pct,
    reviews: reviews.reviews,
    repeatReviews: reviews.repeat,
    recallPct: reviews.recallPct,
    exams: exams.map((e) => ({ title: e.title, pct: e.pct, correct: e.correct, total: e.total, firstSitting: e.firstSitting })),
    pbqs: pbqs.length,
    pbqAveragePct: average(pbqs.map((p) => p.fraction)),
  };
  const empty = minutes === 0 && !daysCompleted.length && !accuracy.n && !reviews.reviews && !exams.length && !pbqs.length;

  // ------------------------------------------------------------ achievements
  const achievements: ReportLine[] = [];
  if (daysCompleted.length) achievements.push({ text: `Completed ${plural(daysCompleted.length, "study day")}: Day ${list(daysCompleted.map(String))}.` });
  if (plannedDays.length && plannedDays.every((d) => d.status === "completed"))
    achievements.push({ text: `Completed a study day on every planned day${inProgress ? " so far" : ""} (${plannedDays.length} of ${plannedDays.length}).` });
  else if (plannedDays.length && !missed.length) achievements.push({ text: `Studied on every planned day${inProgress ? " so far" : ""} (${plannedDays.length} of ${plannedDays.length}).` });
  if (plannedMinutes > 0 && minutes >= plannedMinutes) achievements.push({ text: `Studied ${minutes} minutes on the timer against ${plannedMinutes} planned.` });
  if (accuracy.n >= R.accuracyMinAnswers && accuracy.pct !== null && accuracy.pct >= R.accuracyPct)
    achievements.push({ text: `Answered ${accuracy.n} questions with ${accuracy.pct}% credit.` });
  if (reviews.repeat >= R.recallMinReviews && reviews.recallPct !== null && reviews.recallPct >= R.recallPct)
    achievements.push({ text: `Recalled ${reviews.recallPct}% of the ${reviews.repeat} flashcards you had seen before, at or above the ${R.recallPct}% benchmark.` });
  for (const e of exams)
    if (e.pct !== null && e.correct * 100 >= R.examPct * e.total)
      achievements.push({ text: `${e.title}: ${e.pct}% fully correct (${e.correct} of ${e.total})${e.firstSitting ? "" : ", on a form you had sat before"}.` });
  const examPbqAverage = average(examPbqs.map((p) => p.fraction));
  if (examPbqAverage !== null && examPbqAverage >= R.pbqPct)
    achievements.push({ text: `Averaged ${examPbqAverage}% of the points on ${plural(examPbqs.length, "PBQ")} in exam mode.` });

  // ------------------------------------------------------------ missed goals
  const missedGoals: ReportLine[] = [];
  if (missed.length) missedGoals.push({ text: `No study recorded on ${plural(missed.length, "planned day")}: ${list(missed.map((d) => shortDay(d.date)))}.` });
  if (started.length) missedGoals.push({ text: `Studied but did not complete a study day on ${list(started.map((d) => shortDay(d.date)))}.` });
  if (plannedDays.length && daysCompleted.length < plannedDays.length)
    missedGoals.push({ text: `Completed ${daysCompleted.length} of the ${plural(plannedDays.length, "study day")} planned${inProgress ? " so far" : ""}.` });
  if (plannedMinutes > 0 && minutes < plannedMinutes)
    missedGoals.push({
      text: `Timed study was ${minutes} minutes against ${plannedMinutes} planned (${s.settings.minutesPerDay} a day on ${plural(plannedDays.length, "planned day")}).`,
    });

  // -------------------------------------------------------------- weak areas
  const weakRows = accuracyByObjective(attempts, null)
    .filter((r) => r.n >= R.weakMinAnswers && r.pct !== null && r.pct < R.weakBelowPct)
    .sort((a, b) => a.pct! - b.pct! || b.n - a.n)
    .slice(0, R.weakLimit);
  let weakIds = weakRows.map((r) => r.id);
  let weak: ReportLine[] = weakRows.map((r) => ({
    text: `${r.label}: ${r.pct}% credit over ${plural(r.n, "answer")} this week.`,
    link: { href: `/questions?objective=${r.id}`, label: `Questions on ${r.id}` },
  }));
  if (!weak.length && weeksBack === 0) {
    // Nothing stood out in the week's answers: fall back to mastery over the whole history, and say so.
    const overall = weakAreas(s, now).slice(0, R.weakLimit);
    weakIds = overall.map((x) => x.m.objectiveId);
    weak = overall.map((x) => ({
      text: `${x.m.objectiveId} ${objectiveName(x.m.objectiveId)}: ${MASTERY_LABEL[x.m.level]}${x.m.score !== null ? `, mastery ${x.m.score}%` : ""} (from your whole history, not this week's answers).`,
      link: { href: `/questions?objective=${x.m.objectiveId}`, label: `Questions on ${x.m.objectiveId}` },
    }));
  }

  // ------------------------------------------------------------- adjustments
  const adjustments: ReportLine[] = [];
  const schedule = scheduleFor(s, now);
  if (schedule.overloaded) adjustments.push({ text: schedule.message, link: { href: "/settings", label: "Open Settings" } });
  if (missed.length >= R.missedDays)
    adjustments.push({
      text: `${missed.length} planned days had no study. If those weekdays no longer suit you, change your study days so the plan matches your week.`,
      link: { href: "/settings", label: "Open Settings" },
    });
  for (const id of weakIds)
    adjustments.push({ text: `Re-read the lesson for ${id} and take a short quiz on it before new material.`, link: { href: `/questions?objective=${id}`, label: `Quiz on ${id}` } });
  const due = dueCardIds(s, now).length;
  if (due >= R.dueBacklog) adjustments.push({ text: `${due} flashcards are due now. Clear them in short sittings over the next few days.`, link: { href: "/flashcards", label: "Open flashcards" } });
  if (reviews.repeat >= R.recallMinReviews && reviews.recallPct !== null && reviews.recallPct < R.recallPct)
    adjustments.push({
      text: `Flashcard recall was ${reviews.recallPct}% over ${reviews.repeat} repeat reviews, under the ${R.recallPct}% benchmark. Review due cards every study day so the gaps between reviews stay short.`,
      link: { href: "/flashcards", label: "Open flashcards" },
    });
  const sure = calibration(attempts).sureButWrong.length;
  if (sure >= R.sureButWrong)
    adjustments.push({
      text: `${sure} answers you marked as high confidence were wrong. Go back over those questions: being sure and wrong costs the most on the exam.`,
      link: { href: "/questions?show=missed", label: "Missed questions" },
    });
  if (!adjustments.length)
    adjustments.push(
      empty
        ? { text: inProgress ? "Nothing is recorded for this week yet. Start with today's session." : "Nothing was recorded in this week.", ...(inProgress ? { link: { href: "/today", label: "Open today's session" } } : {}) }
        : { text: "Nothing in this week's record calls for a change. Keep the current plan." },
    );

  return { weekStart, weekEnd, through, inProgress, empty, figures, achievements, missedGoals, weakAreas: weak, adjustments };
}

/** The report as plain text, for copying into notes or a message. */
export function reportText(r: WeeklyReport): string {
  const f = r.figures;
  const lines: string[] = [];
  lines.push(`Weekly progress report: ${shortDay(r.weekStart)} to ${shortDay(r.weekEnd)}, ${r.weekEnd.slice(0, 4)}${r.inProgress ? ` (in progress, through ${shortDay(r.through)})` : ""}`);
  lines.push("");
  lines.push(`Timed study: ${f.minutes} minutes (planned ${f.plannedMinutes})`);
  lines.push(`Study days completed: ${f.daysCompleted.length}${f.daysCompleted.length ? ` (Day ${list(f.daysCompleted.map(String))})` : ""}`);
  lines.push(`Planned days studied: ${f.studiedDates} of ${f.plannedDates}`);
  lines.push(`Questions: ${plural(f.answers, "answer")}${f.accuracyPct !== null ? `, ${f.accuracyPct}% credit` : ""}`);
  lines.push(`Flashcards: ${plural(f.reviews, "review")}${f.recallPct !== null ? `, ${f.recallPct}% recalled of ${f.repeatReviews} seen before` : ""}`);
  if (f.exams.length) lines.push(`Mock exams: ${f.exams.map((e) => `${e.title} ${e.pct ?? 0}% fully correct`).join("; ")}`);
  if (f.pbqs) lines.push(`PBQs: ${f.pbqs} submitted, average ${f.pbqAveragePct ?? 0}% of points`);
  const section = (title: string, items: ReportLine[], none: string) => {
    lines.push("", title);
    if (items.length) for (const x of items) lines.push(`- ${x.text}`);
    else lines.push(`- ${none}`);
  };
  section("Achievements", r.achievements, "None recorded.");
  section("Missed goals", r.missedGoals, "None.");
  section("Weak areas", r.weakAreas, "None stood out.");
  section("Recommended adjustments", r.adjustments, "None.");
  return lines.join("\n");
}
