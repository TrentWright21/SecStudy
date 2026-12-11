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
 * 5. Manual reschedules (template day -> date) override automatic placement.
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
}

export interface Schedule {
  days: ScheduledDay[];
  byDate: Map<string, ScheduledDay[]>;
  /** Lowest template day not yet completed, or null when finished. */
  currentDay: number | null;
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
    if (date) days.push({ templateDay: c.day, date, minutes: dayMinutes(c), status: "completed", extended: c.extended });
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
    });
  });
  for (const c of manual) {
    const date = reschedules[c.day];
    days.push({ templateDay: c.day, date, minutes: dayMinutes(c), status: date === today ? "today" : "upcoming", extended: c.extended });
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
