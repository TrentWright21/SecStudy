import { describe, expect, it } from "vitest";
import { buildSchedule, studyDates } from "@/lib/scheduling/schedule";
import { CURRICULUM } from "@/lib/content";
import { addDays } from "@/lib/scheduling/dates";

const ALL = [0, 1, 2, 3, 4, 5, 6];
const base = { curriculum: CURRICULUM, minutesPerDay: 60, studyDays: ALL, completed: {} };

describe("studyDates", () => {
  it("honors preferred weekdays and excludes the end date", () => {
    // 2027-01-04 is a Monday
    const d = studyDates("2027-01-04", "2027-01-11", [1, 3, 5]);
    expect(d).toEqual(["2027-01-04", "2027-01-06", "2027-01-08"]);
  });
});

describe("buildSchedule", () => {
  it("places 60 days one per day when there is room, with buffer days", () => {
    const s = buildSchedule({ ...base, startDate: "2027-01-01", examDate: "2027-03-05", today: "2027-01-01" });
    expect(s.days).toHaveLength(60);
    expect(s.overloaded).toBe(false);
    expect(s.days[0]).toMatchObject({ templateDay: 1, date: "2027-01-01", status: "today" });
    expect(s.days[59].templateDay).toBe(60);
    expect(s.bufferDates).toBe(63 - 60);
    expect(new Set(s.days.map((d) => d.date)).size).toBe(60);
  });

  it("rebalances after missed days without moving the exam date", () => {
    // Exam exactly 60 days after start; learner did days 1-5 then missed 3 days.
    const start = "2027-01-01";
    const completed: Record<number, string> = {};
    for (let i = 1; i <= 5; i++) completed[i] = addDays(start, i - 1);
    const today = addDays(start, 8);
    const s = buildSchedule({ ...base, startDate: start, examDate: addDays(start, 60), completed, today });
    expect(s.currentDay).toBe(6);
    expect(s.remainingDays).toBe(55);
    expect(s.remainingStudyDates).toBe(52);
    expect(s.overloaded).toBe(true);
    expect(s.suggestedExamDate).toBe(addDays(start, 63));
    // every remaining day is before the exam and none are in the past
    for (const d of s.days.filter((x) => x.status !== "completed")) {
      expect(d.date >= today).toBe(true);
      expect(d.date < addDays(start, 60)).toBe(true);
    }
    // even spread: no date carries more than 2 sessions
    const counts = [...s.byDate.values()].map((l) => l.length);
    expect(Math.max(...counts)).toBeLessThanOrEqual(2);
    expect(s.message).toMatch(/move your exam/);
    // the day that was originally due is flagged as missed-rescheduled
    expect(s.days.find((d) => d.templateDay === 6)?.status).toBe("today");
    expect(s.days.find((d) => d.templateDay === 8)?.status).toBe("missed-rescheduled");
  });

  it("keeps completed days on their completion dates", () => {
    const s = buildSchedule({ ...base, startDate: "2027-01-01", examDate: "2027-03-05", today: "2027-01-03", completed: { 1: "2027-01-01", 2: "2027-01-02" } });
    expect(s.days.find((d) => d.templateDay === 1)).toMatchObject({ date: "2027-01-01", status: "completed" });
    expect(s.days.find((d) => d.templateDay === 3)).toMatchObject({ date: "2027-01-03", status: "today" });
  });

  it("applies manual reschedules", () => {
    const s = buildSchedule({ ...base, startDate: "2027-01-01", examDate: "2027-03-05", today: "2027-01-01", reschedules: { 1: "2027-01-02" } });
    expect(s.days.find((d) => d.templateDay === 1)?.date).toBe("2027-01-02");
    expect(s.byDate.get("2027-01-02")?.map((d) => d.templateDay)).toEqual([1]);
  });

  it("handles a past exam date without crashing", () => {
    const s = buildSchedule({ ...base, startDate: "2027-01-01", examDate: "2027-01-05", today: "2027-01-10" });
    expect(s.overloaded).toBe(true);
    expect(s.days).toHaveLength(60);
  });

  it("reports completion", () => {
    const completed: Record<number, string> = {};
    for (let i = 1; i <= 60; i++) completed[i] = addDays("2027-01-01", i - 1);
    const s = buildSchedule({ ...base, startDate: "2027-01-01", examDate: "2027-03-05", today: "2027-03-02", completed });
    expect(s.currentDay).toBeNull();
    expect(s.message).toMatch(/complete/);
  });
});
