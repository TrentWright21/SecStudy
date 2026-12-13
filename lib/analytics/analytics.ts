/**
 * Figures for the Analytics page. Pure: every number is computed from the
 * stored state (study sessions, answers, flashcard reviews, mock exam and PBQ
 * records), the plan in Settings and the clock passed in. Nothing is stored
 * and nothing is invented: where a figure rests on a rule (how study time is
 * split between topics, what counts as a planned day), the rule is in the
 * function's comment and repeated on the page.
 */
import type { AppState, QuestionAttempt, StudySession } from "@/lib/state/types";
import { BLUEPRINT, CURRICULUM, EXAM_FORM_BY_ID, OBJECTIVE_BY_ID, QUESTION_BY_ID, isPrerequisite } from "@/lib/content";
import { sessionElapsedMs } from "@/lib/state/actions";
import { examSittings, masteryAll, masteryByDomain, pbqResults, scheduleFor } from "@/lib/state/derived";
import { scoreExam } from "@/lib/exams/results";
import type { PbqOutcome } from "@/lib/pbq/stats";
import type { MasteryLevel } from "@/lib/mastery/mastery";
import { addDays, daysBetween, localDate, toISODate, weekday } from "@/lib/scheduling/dates";

// ------------------------------------------------------------------ filters

export type AnalyticsRange = "7d" | "30d" | "all";

export const RANGES: { id: AnalyticsRange; label: string }[] = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "all", label: "Entire study period" },
];

export const ALL = "all";

export interface AnalyticsFilter {
  range: AnalyticsRange;
  /** A domain id ("1" to "5") or "all". */
  domain: string;
  /** An objective id ("2.3") or "all". */
  objective: string;
}

export const DEFAULT_ANALYTICS_FILTER: AnalyticsFilter = { range: "30d", domain: ALL, objective: ALL };

/** A filter that is safe to use: unknown ids fall back to "all", and a chosen objective sets its own domain. */
export function cleanFilter(f: AnalyticsFilter): AnalyticsFilter {
  const range = RANGES.some((r) => r.id === f.range) ? f.range : DEFAULT_ANALYTICS_FILTER.range;
  const objective = OBJECTIVE_BY_ID.get(f.objective);
  if (objective) return { range, domain: objective.domain, objective: objective.id };
  const domain = BLUEPRINT.domains.some((d) => d.id === f.domain) ? f.domain : ALL;
  return { range, domain, objective: ALL };
}

/** The objectives a topic filter keeps, or null when no topic is chosen. */
export function filterObjectiveIds(f: AnalyticsFilter): string[] | null {
  if (f.objective !== ALL) return [f.objective];
  if (f.domain !== ALL) return BLUEPRINT.objectives.filter((o) => o.domain === f.domain).map((o) => o.id);
  return null;
}

/** An objective's title as a row name: the blueprint's sentence without its closing period. */
export function objectiveName(id: string): string {
  return (OBJECTIVE_BY_ID.get(id)?.title ?? "").replace(/\.$/, "");
}

/** How the chosen topic is written on screen, or null when no topic is chosen. */
export function topicFilterLabel(f: AnalyticsFilter): string | null {
  if (f.objective !== ALL) return `objective ${f.objective}`;
  if (f.domain !== ALL) return `domain ${f.domain}.0`;
  return null;
}

// ------------------------------------------------------------------- window

export interface AnalyticsWindow {
  /** First and last local date, both included. `to` is always today. */
  from: string;
  to: string;
  dates: string[];
}

/** Longest window ever drawn, so a plan dated years back cannot make a chart with thousands of days. */
const MAX_WINDOW_DAYS = 400;

function datesBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** The local date of the earliest thing recorded, or null when nothing is. */
export function firstActivityDate(s: AppState): string | null {
  const stamps: string[] = [];
  for (const x of s.sessions) stamps.push(x.date);
  const earliest = (list: { at: string }[]) => {
    let min: string | null = null;
    for (const x of list) if (min === null || x.at < min) min = x.at;
    if (min) stamps.push(localDate(min));
  };
  earliest(s.attempts);
  earliest(s.reviewLog);
  earliest(s.exams.filter((x) => x.submittedAt).map((x) => ({ at: x.submittedAt! })));
  earliest(s.pbqs.filter((x) => x.submittedAt).map((x) => ({ at: x.submittedAt! })));
  return stamps.length ? stamps.sort()[0] : null;
}

/**
 * The dates a range covers, ending today. "Entire study period" starts at the
 * plan's start date (when it is not in the future) or at the first recorded
 * activity, whichever is earlier.
 */
export function analyticsWindow(s: AppState, now: Date, range: AnalyticsRange): AnalyticsWindow {
  const to = toISODate(now);
  let from: string;
  if (range === "7d") from = addDays(to, -6);
  else if (range === "30d") from = addDays(to, -29);
  else {
    const candidates = [firstActivityDate(s), s.settings.startDate <= to ? s.settings.startDate : null].filter((d): d is string => d !== null && d <= to);
    from = candidates.length ? candidates.sort()[0] : to;
    const floor = addDays(to, -(MAX_WINDOW_DAYS - 1));
    if (from < floor) from = floor;
  }
  return { from, to, dates: datesBetween(from, to) };
}

const within = (w: AnalyticsWindow, date: string) => date >= w.from && date <= w.to;

/** The Monday that starts the week a date is in. */
export function weekStartOf(date: string): string {
  return addDays(date, -((weekday(date) + 6) % 7));
}

// --------------------------------------------------------------- study time

const DAY_BY_NUMBER = new Map(CURRICULUM.map((d) => [d.day, d]));

/** Row id for study time on days that teach no single objective (the diagnostic, review days, mock exams). */
export const OTHER_TIME = "other";

/**
 * How a session's timed minutes are split between topics. The timer records
 * time per study day, not per topic, so the time is divided evenly between the
 * objectives that day teaches. A day that teaches none (the diagnostic, the
 * prerequisite lesson, review and mock exam days) has one share with no objective.
 */
function sessionShares(x: StudySession, now: Date): { objectiveId: string | null; ms: number }[] {
  const ms = sessionElapsedMs(x, now);
  const ids = DAY_BY_NUMBER.get(x.templateDay)?.objectiveIds ?? [];
  if (!ids.length) return [{ objectiveId: null, ms }];
  return ids.map((objectiveId) => ({ objectiveId, ms: ms / ids.length }));
}

function sessionMs(x: StudySession, now: Date, objectiveIds: string[] | null): number {
  if (!objectiveIds) return sessionElapsedMs(x, now);
  return sessionShares(x, now)
    .filter((p) => p.objectiveId !== null && objectiveIds.includes(p.objectiveId))
    .reduce((sum, p) => sum + p.ms, 0);
}

export interface DayMinutes {
  date: string;
  minutes: number;
}

/** Minutes on the study-day timer per date. With a topic chosen, only the share of each session that falls to it. */
export function studyMinutesByDay(s: AppState, now: Date, w: AnalyticsWindow, objectiveIds: string[] | null): DayMinutes[] {
  const ms = new Map<string, number>();
  for (const x of s.sessions) if (within(w, x.date)) ms.set(x.date, (ms.get(x.date) ?? 0) + sessionMs(x, now, objectiveIds));
  return w.dates.map((date) => ({ date, minutes: Math.round((ms.get(date) ?? 0) / 60_000) }));
}

export interface TimeRow {
  /** A domain id, an objective id or OTHER_TIME. */
  id: string;
  label: string;
  minutes: number;
}

/**
 * Study time by topic, from the same even split. No topic chosen: one row per
 * domain and one for days that teach no objective. A domain chosen: one row
 * per objective in it. An objective chosen: that objective alone.
 */
export function studyTimeByTopic(s: AppState, now: Date, w: AnalyticsWindow, f: AnalyticsFilter): TimeRow[] {
  const byObjective = new Map<string, number>();
  let other = 0;
  for (const x of s.sessions) {
    if (!within(w, x.date)) continue;
    for (const p of sessionShares(x, now)) {
      if (p.objectiveId === null) other += p.ms;
      else byObjective.set(p.objectiveId, (byObjective.get(p.objectiveId) ?? 0) + p.ms);
    }
  }
  const minutes = (ms: number) => Math.round(ms / 60_000);
  if (f.objective !== ALL) return [{ id: f.objective, label: `${f.objective} ${objectiveName(f.objective)}`.trim(), minutes: minutes(byObjective.get(f.objective) ?? 0) }];
  if (f.domain !== ALL)
    return BLUEPRINT.objectives.filter((o) => o.domain === f.domain).map((o) => ({ id: o.id, label: `${o.id} ${objectiveName(o.id)}`, minutes: minutes(byObjective.get(o.id) ?? 0) }));
  const rows: TimeRow[] = BLUEPRINT.domains.map((d) => ({
    id: d.id,
    label: `${d.id}.0 ${d.name}`,
    minutes: minutes([...byObjective].filter(([id]) => id.startsWith(d.id + ".")).reduce((sum, [, ms]) => sum + ms, 0)),
  }));
  rows.push({ id: OTHER_TIME, label: "Diagnostic, review and mock exam days", minutes: minutes(other) });
  return rows;
}

// -------------------------------------------------------------- consistency

/** Local dates on which anything was recorded: timed study, an answer, a flashcard review, a submitted PBQ or mock exam. */
export function activityDates(s: AppState, now: Date): Set<string> {
  const out = new Set<string>();
  for (const x of s.sessions) if (sessionElapsedMs(x, now) > 0 || x.completedAt) out.add(x.date);
  for (const a of s.attempts) out.add(localDate(a.at));
  for (const r of s.reviewLog) out.add(localDate(r.at));
  for (const p of s.pbqs) if (p.submittedAt) out.add(localDate(p.submittedAt));
  for (const e of s.exams) if (e.submittedAt) out.add(localDate(e.submittedAt));
  return out;
}

/** Template days completed, by the local date each was completed on. */
export function completionsByDate(s: AppState): Map<string, number[]> {
  const out = new Map<string, number[]>();
  for (const x of s.sessions) {
    if (!x.completedAt) continue;
    const date = localDate(x.completedAt);
    out.set(date, [...(out.get(date) ?? []), x.templateDay].sort((a, b) => a - b));
  }
  return out;
}

/**
 * Whether a date was one the plan asked for study on: one of the study
 * weekdays chosen in Settings, from the plan's start date up to today and
 * before the exam date, and not after the last of the 60 days was completed.
 * Only today's Settings are known, so earlier weeks are judged by them too.
 */
export function plannedDateTest(s: AppState, now: Date): (date: string) => boolean {
  const today = toISODate(now);
  const studyDays = new Set(s.settings.studyDays);
  const completed = new Map<number, string>();
  for (const x of s.sessions) if (x.completedAt) completed.set(x.templateDay, localDate(x.completedAt));
  const finishedOn = completed.size >= CURRICULUM.length ? [...completed.values()].sort().at(-1)! : null;
  return (date) =>
    date >= s.settings.startDate && date <= today && date < s.settings.examDate && (finishedOn === null || date <= finishedOn) && studyDays.has(weekday(date));
}

export interface WeekRow {
  weekStart: string;
  /** The Sunday that ends the week. */
  weekEnd: string;
  /** Planned study dates in the week, up to today. */
  planned: number;
  /** Dates in the week with anything recorded. */
  studied: number;
  /** Study days of the 60 completed in the week. */
  completed: number;
  /** Minutes on the study-day timer. */
  minutes: number;
  /** True while the week has not ended. */
  inProgress: boolean;
}

/** One row per Monday-to-Sunday week the window touches. Each week is counted whole, up to today. */
export function weeklyConsistency(s: AppState, now: Date, w: AnalyticsWindow): WeekRow[] {
  const today = toISODate(now);
  const planned = plannedDateTest(s, now);
  const active = activityDates(s, now);
  const done = completionsByDate(s);
  const minutes = new Map<string, number>();
  for (const x of s.sessions) minutes.set(x.date, (minutes.get(x.date) ?? 0) + sessionElapsedMs(x, now));
  const rows: WeekRow[] = [];
  for (let weekStart = weekStartOf(w.from); weekStart <= w.to; weekStart = addDays(weekStart, 7)) {
    const weekEnd = addDays(weekStart, 6);
    const dates = datesBetween(weekStart, weekEnd < today ? weekEnd : today);
    rows.push({
      weekStart,
      weekEnd,
      planned: dates.filter(planned).length,
      studied: dates.filter((d) => active.has(d)).length,
      completed: dates.reduce((n, d) => n + (done.get(d)?.length ?? 0), 0),
      minutes: Math.round(dates.reduce((sum, d) => sum + (minutes.get(d) ?? 0), 0) / 60_000),
      inProgress: weekEnd >= today,
    });
  }
  return rows;
}

/**
 * What happened on a date, against the plan.
 * completed: a planned date on which a study day was completed.
 * studied: a planned date with something recorded but no study day completed.
 * missed: a planned date with nothing recorded.
 * pending: today, planned, no study day completed yet.
 * extra: a date the plan did not ask for, with something recorded.
 * rest: a date the plan did not ask for, with nothing recorded.
 */
export type DayStatus = "completed" | "studied" | "missed" | "pending" | "extra" | "rest";

export interface DayRow {
  date: string;
  planned: boolean;
  status: DayStatus;
  /** Template days completed on this date. */
  completedDays: number[];
}

export interface DailyCompletion {
  days: DayRow[];
  /** Planned dates in the window, not counting today while it is pending. */
  planned: number;
  /** Of those, the dates on which a study day was completed. */
  completed: number;
  /** completed / planned as a whole percentage, or null with no planned date. */
  rate: number | null;
}

export function dailyCompletion(s: AppState, now: Date, w: AnalyticsWindow): DailyCompletion {
  const today = toISODate(now);
  const planned = plannedDateTest(s, now);
  const active = activityDates(s, now);
  const done = completionsByDate(s);
  const days: DayRow[] = w.dates.map((date) => {
    const completedDays = done.get(date) ?? [];
    const isPlanned = planned(date);
    let status: DayStatus;
    if (isPlanned) status = completedDays.length ? "completed" : date === today ? "pending" : active.has(date) ? "studied" : "missed";
    else status = active.has(date) ? "extra" : "rest";
    return { date, planned: isPlanned, status, completedDays };
  });
  const counted = days.filter((d) => d.planned && d.status !== "pending");
  const completed = counted.filter((d) => d.status === "completed").length;
  return { days, planned: counted.length, completed, rate: counted.length ? Math.round((completed / counted.length) * 100) : null };
}

// ------------------------------------------------------------------ mastery

export interface DomainMastery {
  domainId: string;
  name: string;
  /** 0..100, or null when no objective in the domain has a score yet. */
  score: number | null;
  /** Objectives in the domain with a score, and how many the domain has. */
  covered: number;
  total: number;
}

/** Mastery by domain as it stands now. A date range does not apply: mastery is a current estimate. */
export function domainMastery(s: AppState, now: Date): DomainMastery[] {
  return masteryByDomain(masteryAll(s, now)).map((d) => ({ domainId: d.domain.id, name: d.domain.name, score: d.score, covered: d.covered, total: d.total }));
}

export interface MasteryCell {
  objectiveId: string;
  title: string;
  domainId: string;
  level: MasteryLevel;
  score: number | null;
  /** 0 when there is no score; 1 to 5 by score: under 60, 60 to 74, 75 to 89, 90 and over are 2 to 5, and 1 is under 40. */
  step: number;
  distinctQuestions: number;
}

/** The colour step for a mastery score. The cuts at 60, 75 and 90 are the mastery levels' own. */
export function masteryStep(score: number | null): number {
  if (score === null) return 0;
  if (score < 40) return 1;
  if (score < 60) return 2;
  if (score < 75) return 3;
  if (score < 90) return 4;
  return 5;
}

export const MASTERY_STEP_LABELS = ["No score yet", "Under 40", "40 to 59", "60 to 74", "75 to 89", "90 and over"] as const;

/** One cell per objective, in blueprint order, as mastery stands now. */
export function masteryCells(s: AppState, now: Date, objectiveIds: string[] | null): MasteryCell[] {
  return masteryAll(s, now)
    .filter((m) => !objectiveIds || objectiveIds.includes(m.objectiveId))
    .map((m) => {
      const o = OBJECTIVE_BY_ID.get(m.objectiveId)!;
      return { objectiveId: m.objectiveId, title: objectiveName(o.id), domainId: o.domain, level: m.level, score: m.score, step: masteryStep(m.score), distinctQuestions: m.distinctQuestions };
    });
}

// ---------------------------------------------------------------- questions

/**
 * Answers in the window and topic, from every source: lessons, quizzes, study
 * days, the diagnostic and submitted mock exams. Answers to prerequisite
 * questions (Day 3) are on no exam objective and are left out.
 */
export function scopedAttempts(s: AppState, w: AnalyticsWindow, objectiveIds: string[] | null): QuestionAttempt[] {
  return s.attempts.filter((a) => !isPrerequisite(a.objectiveId) && (!objectiveIds || objectiveIds.includes(a.objectiveId)) && within(w, localDate(a.at)));
}

export interface AccuracyRow {
  id: string;
  label: string;
  /** Answers counted. */
  n: number;
  /** Answers that were fully correct. */
  correct: number;
  /** Credit earned as a whole percentage (partial credit on multiple-response questions included), or null with no answers. */
  pct: number | null;
}

function accuracyRow(id: string, label: string, attempts: QuestionAttempt[]): AccuracyRow {
  const credit = attempts.reduce((sum, a) => sum + a.score, 0);
  return { id, label, n: attempts.length, correct: attempts.filter((a) => a.correct).length, pct: attempts.length ? Math.round((credit / attempts.length) * 100) : null };
}

export function overallAccuracy(attempts: QuestionAttempt[]): AccuracyRow {
  return accuracyRow("all", "All answers", attempts);
}

export function accuracyByDomain(attempts: QuestionAttempt[]): AccuracyRow[] {
  return BLUEPRINT.domains.map((d) =>
    accuracyRow(
      d.id,
      `${d.id}.0 ${d.name}`,
      attempts.filter((a) => a.objectiveId.startsWith(d.id + ".")),
    ),
  );
}

/** One row per objective in scope, in blueprint order, including objectives with no answers. */
export function accuracyByObjective(attempts: QuestionAttempt[], objectiveIds: string[] | null): AccuracyRow[] {
  return BLUEPRINT.objectives
    .filter((o) => !objectiveIds || objectiveIds.includes(o.id))
    .map((o) =>
      accuracyRow(
        o.id,
        `${o.id} ${objectiveName(o.id)}`,
        attempts.filter((a) => a.objectiveId === o.id),
      ),
    );
}

/** Within one objective: one row per question topic that has answers, most answers first. */
export function accuracyByConcept(attempts: QuestionAttempt[], objectiveId: string): AccuracyRow[] {
  const byTopic = new Map<string, QuestionAttempt[]>();
  for (const a of attempts) {
    if (a.objectiveId !== objectiveId) continue;
    const topic = QUESTION_BY_ID.get(a.questionId)?.topic;
    if (topic) byTopic.set(topic, [...(byTopic.get(topic) ?? []), a]);
  }
  return [...byTopic].map(([topic, list]) => accuracyRow(topic, topic, list)).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
}

const DIFFICULTY_LABEL = { foundational: "Foundational", intermediate: "Intermediate", advanced: "Advanced", exam: "Exam level" } as const;

export function accuracyByDifficulty(attempts: QuestionAttempt[]): AccuracyRow[] {
  return (Object.keys(DIFFICULTY_LABEL) as (keyof typeof DIFFICULTY_LABEL)[]).map((d) =>
    accuracyRow(
      d,
      DIFFICULTY_LABEL[d],
      attempts.filter((a) => a.difficulty === d),
    ),
  );
}

export interface MissedConcept {
  objectiveId: string;
  /** The question topic, as written in the question bank. */
  topic: string;
  /** Answers that were not fully correct. */
  misses: number;
  /** All answers on the concept in scope. */
  attempts: number;
  /** Different questions missed. */
  questions: number;
  /** When it was last missed (ISO time). */
  lastMissedAt: string;
}

/** The concepts missed most often: answers grouped by objective and question topic, most misses first. */
export function missedConcepts(attempts: QuestionAttempt[], limit = 10): MissedConcept[] {
  const groups = new Map<string, { objectiveId: string; topic: string; all: QuestionAttempt[] }>();
  for (const a of attempts) {
    const topic = QUESTION_BY_ID.get(a.questionId)?.topic;
    if (!topic) continue;
    const key = `${a.objectiveId}|${topic}`;
    const g = groups.get(key) ?? { objectiveId: a.objectiveId, topic, all: [] };
    g.all.push(a);
    groups.set(key, g);
  }
  return [...groups.values()]
    .map((g) => {
      const missed = g.all.filter((a) => !a.correct);
      return {
        objectiveId: g.objectiveId,
        topic: g.topic,
        misses: missed.length,
        attempts: g.all.length,
        questions: new Set(missed.map((a) => a.questionId)).size,
        lastMissedAt: missed.reduce((max, a) => (a.at > max ? a.at : max), ""),
      };
    })
    .filter((c) => c.misses > 0)
    .sort((a, b) => b.misses - a.misses || b.misses / b.attempts - a.misses / a.attempts || (a.lastMissedAt < b.lastMissedAt ? 1 : -1) || a.topic.localeCompare(b.topic))
    .slice(0, limit);
}

// --------------------------------------------------------------- mock exams

export interface ExamPoint {
  /** Position among all submitted sittings, from 1. It does not change with the filter. */
  n: number;
  attemptId: string;
  formId: string;
  title: string;
  /** Local date submitted. */
  date: string;
  /** Questions counted, and how many were fully correct. With a topic chosen, only that topic's questions. */
  total: number;
  correct: number;
  /** Whole percentage fully correct, or null when the sitting had no question on the chosen topic. Never a scaled score. */
  pct: number | null;
  /** False when the same form had been sat before, so its questions were no longer unseen. */
  firstSitting: boolean;
}

/** Submitted mock exams in the window, oldest first. */
export function examTrend(s: AppState, w: AnalyticsWindow, objectiveIds: string[] | null): ExamPoint[] {
  return examSittings(s)
    .map((x, i) => ({ x, n: i + 1 }))
    .filter(({ x }) => within(w, localDate(x.submittedAt)))
    .map(({ x, n }) => {
      let total = x.total;
      let correct = x.correct;
      if (objectiveIds) {
        const attempt = s.exams.find((e) => e.id === x.attemptId)!;
        const lines = scoreExam(attempt, QUESTION_BY_ID).lines.filter((l) => objectiveIds.includes(l.objectiveId));
        total = lines.length;
        correct = lines.filter((l) => l.correct).length;
      }
      return {
        n,
        attemptId: x.attemptId,
        formId: x.formId,
        title: EXAM_FORM_BY_ID.get(x.formId)?.title ?? x.formId,
        date: localDate(x.submittedAt),
        total,
        correct,
        pct: total ? Math.round((correct / total) * 100) : null,
        firstSitting: x.firstSitting,
      };
    });
}

// --------------------------------------------------------------------- PBQs

/** Submitted PBQs in the window, oldest first. With a topic chosen, the PBQs that exercise it. */
export function pbqTrend(s: AppState, w: AnalyticsWindow, objectiveIds: string[] | null): PbqOutcome[] {
  return pbqResults(s).filter((o) => within(w, localDate(o.submittedAt)) && (!objectiveIds || o.objectiveIds.some((id) => objectiveIds.includes(id))));
}

// --------------------------------------------------------------- flashcards

export interface ReviewDay {
  date: string;
  /** Every review that day. */
  reviews: number;
  /** Reviews of cards that had been reviewed before: the only ones that test recall. */
  repeat: number;
  /** Repeat reviews not rated Again. */
  recalled: number;
  /** recalled / repeat as a whole percentage, or null with no repeat review. */
  recallPct: number | null;
}

export interface ReviewTotals {
  days: ReviewDay[];
  reviews: number;
  repeat: number;
  recalled: number;
  recallPct: number | null;
}

/**
 * Flashcard reviews per date. With a topic chosen, only reviews of the
 * course's cards on that topic; with none, the learner's own cards and the
 * prerequisite cards are included too.
 */
export function flashcardReviews(s: AppState, w: AnalyticsWindow, objectiveIds: string[] | null): ReviewTotals {
  const byDate = new Map<string, { reviews: number; repeat: number; recalled: number }>();
  for (const r of s.reviewLog) {
    if (objectiveIds && !objectiveIds.includes(r.objectiveId)) continue;
    const date = localDate(r.at);
    if (!within(w, date)) continue;
    const d = byDate.get(date) ?? { reviews: 0, repeat: 0, recalled: 0 };
    d.reviews++;
    if (r.retrievability !== null) {
      d.repeat++;
      if (r.rating > 1) d.recalled++;
    }
    byDate.set(date, d);
  }
  const days = w.dates.map((date) => {
    const d = byDate.get(date) ?? { reviews: 0, repeat: 0, recalled: 0 };
    return { date, ...d, recallPct: d.repeat ? Math.round((d.recalled / d.repeat) * 100) : null };
  });
  const sum = (k: "reviews" | "repeat" | "recalled") => days.reduce((n, d) => n + d[k], 0);
  const repeat = sum("repeat");
  const recalled = sum("recalled");
  return { days, reviews: sum("reviews"), repeat, recalled, recallPct: repeat ? Math.round((recalled / repeat) * 100) : null };
}

// --------------------------------------------------------------------- pace

/** How many days back the pace is measured over. */
export const PACE_WINDOW_DAYS = 14;

export interface CompletionEstimate {
  totalDays: number;
  completedDays: number;
  remainingDays: number;
  examDate: string;
  /** The plan as it is laid out now: the date of the last study day still to do, or of the last one completed when none is left. */
  plan: { date: string | null; daysBeforeExam: number | null; overloaded: boolean; message: string; suggestedExamDate: string | null };
  /**
   * A projection from what was actually done: study days completed in the
   * last 14 days, carried forward at the same rate. `date` is null when none
   * was completed in that time, because there is no pace to carry forward.
   */
  pace: { completedInWindow: number; perWeek: number; date: string | null; daysBeforeExam: number | null };
}

export function completionEstimate(s: AppState, now: Date): CompletionEstimate {
  const today = toISODate(now);
  const schedule = scheduleFor(s, now);
  const totalDays = CURRICULUM.length;
  const remainingDays = schedule.remainingDays;
  const examDate = s.settings.examDate;
  const todo = schedule.days.filter((d) => d.status !== "completed");
  const doneDates = [...completionsByDate(s).keys()].sort();
  const planDate = todo.length ? todo.reduce((max, d) => (d.date > max ? d.date : max), todo[0].date) : (doneDates.at(-1) ?? null);

  const from = addDays(today, -(PACE_WINDOW_DAYS - 1));
  let completedInWindow = 0;
  for (const [date, days] of completionsByDate(s)) if (date >= from && date <= today) completedInWindow += days.length;
  let paceDate: string | null = null;
  if (remainingDays === 0) paceDate = doneDates.at(-1) ?? null;
  else if (completedInWindow > 0) paceDate = addDays(today, Math.ceil((remainingDays * PACE_WINDOW_DAYS) / completedInWindow));

  return {
    totalDays,
    completedDays: totalDays - remainingDays,
    remainingDays,
    examDate,
    plan: {
      date: planDate,
      daysBeforeExam: planDate ? daysBetween(planDate, examDate) : null,
      overloaded: schedule.overloaded,
      message: schedule.message,
      suggestedExamDate: schedule.suggestedExamDate,
    },
    pace: {
      completedInWindow,
      perWeek: Math.round((completedInWindow / PACE_WINDOW_DAYS) * 7 * 10) / 10,
      date: paceDate,
      daysBeforeExam: paceDate ? daysBetween(paceDate, examDate) : null,
    },
  };
}
