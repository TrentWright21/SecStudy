import { describe, expect, it } from "vitest";
import { CURRICULUM } from "@/lib/content";
import { clearReschedule, completeSession, rescheduleDay, startSession } from "@/lib/state/actions";
import { scheduleFor } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import { buildSchedule, rescheduleProblem } from "@/lib/scheduling/schedule";
import { exportState, importState } from "@/lib/storage/migrate";

// 2027-01-04 is a Monday. The exam is ten weeks later, so there is room: 60 days on 70 dates.
const START = "2027-01-04";
const EXAM = "2027-03-15";
const ALL = [0, 1, 2, 3, 4, 5, 6];
const base = { curriculum: CURRICULUM, minutesPerDay: 60, studyDays: ALL, completed: {} as Record<number, string>, startDate: START, examDate: EXAM, today: START };
const dateOf = (s: ReturnType<typeof buildSchedule>, day: number) => s.days.find((d) => d.templateDay === day)!;
const problem = (day: number, date: string, completed: Record<number, string> = {}, today = START) => rescheduleProblem({ curriculum: CURRICULUM, completed, examDate: EXAM, today, day, date });

describe("which dates a day can be moved to", () => {
  it("allows any date from today to the day before the exam", () => {
    expect(problem(12, START)).toBeNull();
    expect(problem(12, "2027-02-06")).toBeNull();
    expect(problem(12, "2027-03-14")).toBeNull();
  });

  it("refuses the exam date and anything after it, and says where to change it", () => {
    expect(problem(12, EXAM)).toMatch(/before your exam date.*Settings/);
    expect(problem(12, "2027-04-01")).toMatch(/before your exam date/);
  });

  it("refuses a date that has passed", () => {
    expect(problem(12, "2027-01-03")).toMatch(/has passed/);
    expect(problem(12, "2027-01-10", {}, "2027-01-11")).toMatch(/has passed/);
  });

  it("refuses a day that is done, a day that does not exist, and something that is not a date", () => {
    expect(problem(1, "2027-02-01", { 1: START })).toBe("Day 1 is already done.");
    expect(problem(61, "2027-02-01")).toBe("There is no study day 61.");
    expect(problem(12, "")).toBe("Choose a date.");
    expect(problem(12, "2027-02-30")).toBe("Choose a date.");
    expect(problem(12, "02/01/2027")).toBe("Choose a date.");
  });
});

describe("the schedule with a day moved by hand", () => {
  it("is unchanged in order without one: the next day is the lowest not yet done", () => {
    const s = buildSchedule(base);
    expect(s.nextDay).toBe(1);
    expect(s.days.every((d) => !d.manual)).toBe(true);
    const some = buildSchedule({ ...base, completed: { 1: "2027-01-04", 2: "2027-01-05" }, today: "2027-01-06" });
    expect(some.nextDay).toBe(3);
    expect(some.nextDay).toBe(some.currentDay);
    const done: Record<number, string> = {};
    for (const c of CURRICULUM) done[c.day] = START;
    expect(buildSchedule({ ...base, completed: done }).nextDay).toBeNull();
  });

  it("puts the day on the chosen date, marks it, and spreads the others over the dates that are left", () => {
    const plain = buildSchedule(base);
    expect(dateOf(plain, 12).date).toBe("2027-01-15");
    const s = buildSchedule({ ...base, reschedules: { 12: "2027-02-20" } });
    expect(dateOf(s, 12)).toMatchObject({ date: "2027-02-20", manual: true, status: "upcoming" });
    // No other day is on the chosen date, every day is still placed once, and day 13 closes the gap.
    expect(s.byDate.get("2027-02-20")!.map((d) => d.templateDay)).toEqual([12]);
    expect(s.days).toHaveLength(60);
    expect(new Set(s.days.map((d) => d.templateDay)).size).toBe(60);
    expect(dateOf(s, 13).date).toBe("2027-01-15");
    expect(s.days.filter((d) => d.manual).map((d) => d.templateDay)).toEqual([12]);
    expect(s.overloaded).toBe(false);
    expect(s.bufferDates).toBe(plain.bufferDates);
  });

  it("makes a day moved to today the next one to study, ahead of lower-numbered days", () => {
    const s = buildSchedule({ ...base, completed: { 1: "2027-01-04", 2: "2027-01-05" }, today: "2027-01-06", reschedules: { 20: "2027-01-06" } });
    expect(dateOf(s, 20)).toMatchObject({ date: "2027-01-06", status: "today", manual: true });
    expect(s.nextDay).toBe(20);
    expect(s.currentDay).toBe(3);
    expect(dateOf(s, 3).date).toBe("2027-01-07");
  });

  it("leaves a moved day where it is while the days before it are done or missed", () => {
    const moved = { 12: "2027-02-20" };
    const later = buildSchedule({ ...base, completed: { 1: "2027-01-04" }, today: "2027-01-20", reschedules: moved });
    expect(dateOf(later, 12).date).toBe("2027-02-20");
    expect(later.nextDay).toBe(2);
  });

  it("forgets a chosen date that passed without the day being done", () => {
    const s = buildSchedule({ ...base, today: "2027-02-21", reschedules: { 12: "2027-02-20" } });
    expect(dateOf(s, 12).manual).toBe(false);
    expect(dateOf(s, 12).date >= "2027-02-21").toBe(true);
  });

  it("allows two days moved to one date, which then holds both", () => {
    const s = buildSchedule({ ...base, reschedules: { 12: "2027-02-20", 30: "2027-02-20" } });
    expect(s.byDate.get("2027-02-20")!.map((d) => d.templateDay)).toEqual([12, 30]);
  });

  it("puts a day on a date that is not a preferred study day when the learner chooses it", () => {
    // Weekdays only; 2027-01-09 is a Saturday.
    const s = buildSchedule({ ...base, studyDays: [1, 2, 3, 4, 5], examDate: "2027-04-12", reschedules: { 5: "2027-01-09" } });
    expect(dateOf(s, 5)).toMatchObject({ date: "2027-01-09", manual: true });
    expect(s.days.filter((d) => !d.manual).every((d) => ![0, 6].includes(new Date(`${d.date}T12:00:00`).getDay()))).toBe(true);
  });
});

describe("moving a day in the stored record", () => {
  const now = new Date(2027, 0, 4, 12);
  const fresh = () => {
    const s = initialState(now);
    return { ...s, settings: { ...s.settings, startDate: START, examDate: EXAM, studyDays: ALL } };
  };

  it("stores the chosen date and the schedule follows it", () => {
    const s = rescheduleDay(fresh(), 12, "2027-02-20", now);
    expect(s.reschedules).toEqual({ "12": "2027-02-20" });
    expect(scheduleFor(s, now).days.find((d) => d.templateDay === 12)).toMatchObject({ date: "2027-02-20", manual: true });
    expect(importState(exportState(s)).reschedules).toEqual({ "12": "2027-02-20" });
  });

  it("changes nothing when the date cannot be chosen or is already the chosen one", () => {
    const s = fresh();
    expect(rescheduleDay(s, 12, EXAM, now)).toBe(s);
    expect(rescheduleDay(s, 12, "2027-01-01", now)).toBe(s);
    expect(rescheduleDay(s, 99, "2027-02-20", now)).toBe(s);
    const moved = rescheduleDay(s, 12, "2027-02-20", now);
    expect(rescheduleDay(moved, 12, "2027-02-20", now)).toBe(moved);
  });

  it("will not move a day that is done", () => {
    const done = completeSession(startSession(fresh(), 1, now), new Date(2027, 0, 4, 13));
    expect(rescheduleDay(done, 1, "2027-02-20", new Date(2027, 0, 4, 14))).toBe(done);
  });

  it("gives the day back to the automatic plan", () => {
    const moved = rescheduleDay(rescheduleDay(fresh(), 12, "2027-02-20", now), 30, "2027-02-21", now);
    const back = clearReschedule(moved, 12, now);
    expect(back.reschedules).toEqual({ "30": "2027-02-21" });
    expect(scheduleFor(back, now).days.find((d) => d.templateDay === 12)).toMatchObject({ date: "2027-01-15", manual: false });
    expect(clearReschedule(back, 12, now)).toBe(back);
  });
});
