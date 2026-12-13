/**
 * Maps the 60 template days onto calendar dates and rebalances after missed days.
 *
 * Rules (documented in docs/ARCHITECTURE.md#scheduling):
 * 1. Completed template days stay on the date they were completed.
 * 2. Remaining template days are spread over the remaining study dates from
 *    `today` up to the day before the exam, honoring preferred study days.
 * 3. If there are at least as many dates as remaining days, each date gets at
 *    most one template day and spare dates become buffer days at the end.
 * 4. If there are fewer dates, days are distributed evenly (some dates get two
 *    sessions) and the plan is flagged `overloaded` with an explanation and the
 *    earliest exam date that would restore one session per study day.
 *    The exam date is never moved automatically.
 * 5. Manual reschedules (template day -> date) override automatic placement:
 *    the day goes on the date the learner chose, that date is taken out of the
 *    dates the other days are spread over, and a chosen date that has passed
 *    without the day being done is forgotten (the day is placed automatically
 *    again). `rescheduleProblem` says which dates can be chosen.
 * 6. `nextDay` is the first day not yet done in date order. Without manual
 *    moves it is the lowest-numbered one; with them it follows the learner's order.
 */
import type { CurriculumDay } from "@/lib/content/schemas";
import { addDays, daysBetween, maxDate, weekday } from "./dates";

export interface ScheduleInput {
  curriculum: CurriculumDay[];
  startDate: string;
  examDate: string;
  studyDays: number[];
  minutesPerDay: number;
  /** template day -> ISO date it was completed */
  completed: Record<number, string>;
  /** template day -> ISO date chosen manually */
  reschedules?: Record<number, string>;
  today: string;
}

export interface ScheduledDay {
  templateDay: number;
  date: string;
  minutes: number;
  status: "completed" | "today" | "upcoming" | "missed-rescheduled";
  extended: boolean;
  /** True when the learner put this day on its date by hand. */
  manual: boolean;
}

export interface Schedule {
  days: ScheduledDay[];
  byDate: Map<string, ScheduledDay[]>;
  /** Lowest template day not yet completed, or null when finished. */
  currentDay: number | null;
  /** The day to study next: the first one not yet completed in date order (see rule 6), or null when finished. */
  nextDay: number | null;
  remainingDays: number;
  remainingStudyDates: number;
  overloaded: boolean;
  bufferDates: number;
  /** Human-readable explanation of the plan's health. */
  message: string;
  /** Earliest exam date that gives one session per study date (only when overloaded). */
  suggestedExamDate: string | null;
  totalPlannedMinutes: number;
}

export function dayMinutes(day: CurriculumDay): number {
  return day.blocks.reduce((s, b) => s + b.minutes, 0);
}

/** Study dates in [from, until) that fall on preferred weekdays. */
export function studyDates(from: string, until: string, studyDays: number[]): string[] {
  const out: string[] = [];
  const allowed = new Set(studyDays);
  for (let d = from; d < until; d = addDays(d, 1)) {
    if (allowed.has(weekday(d))) out.push(d);
    if (out.length > 1000) break; // guard against bad input
  }
  return out;
}

export function buildSchedule(input: ScheduleInput): Schedule {
  const { curriculum, startDate, examDate, studyDays, completed, today } = input;
  const reschedules = input.reschedules ?? {};
  const sorted = [...curriculum].sort((a, b) => a.day - b.day);

  const days: ScheduledDay[] = [];
  for (const c of sorted) {
    const date = completed[c.day];
    if (date) days.push({ templateDay: c.day, date, minutes: dayMinutes(c), status: "completed", extended: c.extended, manual: false });
  }

  const remaining = sorted.filter((c) => !completed[c.day]);
  const manual = remaining.filter((c) => reschedules[c.day] && reschedules[c.day] >= today);
  const auto = remaining.filter((c) => !(reschedules[c.day] && reschedules[c.day] >= today));

  const from = maxDate(startDate, today);
  const manualDates = new Set(manual.map((c) => reschedules[c.day]));
  const dates = studyDates(from, examDate, studyDays).filter((d) => !manualDates.has(d));

  let overloaded = false;
  let bufferDates = 0;
  const placement: string[] = [];

  if (auto.length === 0) {
    bufferDates = dates.length;
  } else if (dates.length === 0) {
    overloaded = true;
    // No study dates left before the exam: stack everything on the exam eve (or today).
    const fallback = maxDate(today, addDays(examDate, -1));
    for (let i = 0; i < auto.length; i++) placement.push(fallback);
  } else if (dates.length >= auto.length) {
    for (let i = 0; i < auto.length; i++) placement.push(dates[i]);
    bufferDates = dates.length - auto.length;
  } else {
    overloaded = true;
    // Spread evenly: day k goes to date floor(k * N / M).
    const n = dates.length;
    const m = auto.length;
    for (let k = 0; k < m; k++) placement.push(dates[Math.floor((k * n) / m)]);
  }

  auto.forEach((c, i) => {
    const date = placement[i];
    const wasScheduledBefore = daysBetween(startDate, today) > 0 && c.day <= expectedDayByDate(startDate, today, studyDays);
    days.push({
      templateDay: c.day,
      date,
      minutes: dayMinutes(c),
      status: date === today ? "today" : wasScheduledBefore ? "missed-rescheduled" : "upcoming",
      extended: c.extended,
      manual: false,
    });
  });
  for (const c of manual) {
    const date = reschedules[c.day];
    days.push({ templateDay: c.day, date, minutes: dayMinutes(c), status: date === today ? "today" : "upcoming", extended: c.extended, manual: true });
  }

  days.sort((a, b) => (a.date === b.date ? a.templateDay - b.templateDay : a.date < b.date ? -1 : 1));

  const byDate = new Map<string, ScheduledDay[]>();
  for (const d of days) {
    const list = byDate.get(d.date) ?? [];
    list.push(d);
    byDate.set(d.date, list);
  }

  // Overload can also come from minutes: a date's load far above the daily budget.
  const heavyDates = [...byDate.entries()].filter(
    ([date, list]) => date >= today && list.filter((x) => x.status !== "completed").length > 1,
  );

  let suggestedExamDate: string | null = null;
  if (overloaded) {
    // Walk forward until there are enough study dates for one session each.
    let candidate = examDate;
    for (let i = 0; i < 400; i++) {
      if (studyDates(from, candidate, studyDays).length >= auto.length + manual.length) break;
      candidate = addDays(candidate, 1);
    }
    suggestedExamDate = candidate;
  }

  const currentDay = remaining.length ? remaining[0].day : null;
  const nextDay = days.find((d) => d.status !== "completed")?.templateDay ?? null;
  const totalPlannedMinutes = days.reduce((s, d) => s + d.minutes, 0);

  let message: string;
  if (currentDay === null) message = "All 60 study days are complete. Focus on readiness benchmarks and light review.";
  else if (overloaded)
    message =
      `You have ${remaining.length} study sessions left but only ${dates.length + manualDates.size} study days before your exam. ` +
      `${heavyDates.length} day(s) now hold two sessions. To keep one session per day, move your exam to ${suggestedExamDate} ` +
      `or add study days in Settings.`;
  else if (bufferDates > 0)
    message = `On track. ${remaining.length} sessions left with ${bufferDates} spare study day(s) before your exam for extra review.`;
  else message = `On track, with no spare days. Missing a day will put two sessions on some days.`;

  return {
    days,
    byDate,
    currentDay,
    nextDay,
    remainingDays: remaining.length,
    remainingStudyDates: dates.length + manualDates.size,
    overloaded,
    bufferDates,
    message,
    suggestedExamDate,
    totalPlannedMinutes,
  };
}

/** How many template days the learner "should" have finished before `today` on the original plan. */
export function expectedDayByDate(startDate: string, today: string, studyDays: number[]): number {
  return studyDates(startDate, today, studyDays).length;
}

/**
 * Why a study day cannot be moved to a date by hand, as a sentence; null when
 * it can. A day may be moved to any date from today up to the day before the
 * exam, whether or not it is one of the preferred study days, and whether or
 * not another day is already there.
 */
export function rescheduleProblem(args: { curriculum: CurriculumDay[]; completed: Record<number, string>; examDate: string; today: string; day: number; date: string }): string | null {
  const { day, date, today, examDate } = args;
  if (!args.curriculum.some((c) => c.day === day)) return `There is no study day ${day}.`;
  if (args.completed[day]) return `Day ${day} is already done.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || addDays(date, 0) !== date) return "Choose a date.";
  if (date < today) return "That date has passed. Choose today or a later date.";
  if (date >= examDate) return "Choose a date before your exam date. To study later than that, move the exam date in Settings.";
  return null;
}
