// Stored times are in UTC. A learner in the Americas who studies in the evening is already on "tomorrow" in UTC,
// so every date shown or counted must be the learner's own calendar date. This file runs in U.S. Central time.
process.env.TZ = "America/Chicago";

import { describe, expect, it } from "vitest";
import { activityDates, analyticsWindow, dailyCompletion, weeklyConsistency } from "@/lib/analytics/analytics";
import { weeklyReport } from "@/lib/analytics/weekly-report";
import { QUESTIONS } from "@/lib/content";
import { completeSession, completedDays, recordAttempt, startSession } from "@/lib/state/actions";
import { recentActivity, scheduleFor, streak } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import { localDate, toISODate } from "@/lib/scheduling/dates";
import type { AppState } from "@/lib/state/types";

/** A study day done from 7:30 PM to 8:15 PM Central: 01:30 to 02:15 UTC on the next date. */
function evening(s: AppState, day: number, utcDate: string): AppState {
  return completeSession(startSession(s, day, new Date(`${utcDate}T01:30:00Z`)), new Date(`${utcDate}T02:15:00Z`));
}

describe("dates are the learner's local dates", () => {
  it("runs this file in Central time", () => {
    expect(toISODate(new Date("2027-01-05T01:30:00Z"))).toBe("2027-01-04");
    expect(localDate("2027-01-05T01:30:00Z")).toBe("2027-01-04");
    expect(localDate("2027-01-05T18:00:00Z")).toBe("2027-01-05");
  });

  // Monday, Tuesday and Wednesday evening, Jan 4 to 6.
  let s = initialState(new Date("2027-01-04T14:00:00Z"));
  s = evening(s, 1, "2027-01-05");
  s = evening(s, 2, "2027-01-06");
  s = evening(s, 3, "2027-01-07");
  const q = QUESTIONS.find((x) => x.objectiveId === "1.1")!;
  s = recordAttempt(s, { questionId: q.id, selected: q.correct, context: "quiz", ms: 1000 }, new Date("2027-01-07T02:30:00Z")).state;
  // 8:40 PM on Wednesday Jan 6.
  const now = new Date("2027-01-07T02:40:00Z");

  it("records an evening's study day on that evening's date", () => {
    expect(completedDays(s)).toEqual({ 1: "2027-01-04", 2: "2027-01-05", 3: "2027-01-06" });
    const schedule = scheduleFor(s, now);
    expect(schedule.days.filter((d) => d.status === "completed").map((d) => d.date)).toEqual(["2027-01-04", "2027-01-05", "2027-01-06"]);
  });

  it("counts tonight's session in the streak", () => {
    expect(streak(s, now)).toBe(3);
    // Before tonight's session the streak was the two evenings before.
    expect(streak({ ...s, sessions: s.sessions.slice(0, 2) }, new Date("2027-01-07T00:00:00Z"))).toBe(2);
  });

  it("dates recent activity and analytics by the local day", () => {
    expect(recentActivity(s).map((a) => [a.date, a.text])).toEqual([
      ["2027-01-06", "Completed study day 3"],
      ["2027-01-06", "Answered 1 question(s), 1 correct"],
      ["2027-01-05", "Completed study day 2"],
      ["2027-01-04", "Completed study day 1"],
    ]);
    expect([...activityDates(s, now)].sort()).toEqual(["2027-01-04", "2027-01-05", "2027-01-06"]);
    const w = analyticsWindow(s, now, "all");
    expect(w).toMatchObject({ from: "2027-01-04", to: "2027-01-06" });
    expect(dailyCompletion(s, now, w)).toMatchObject({ planned: 3, completed: 3, rate: 100 });
    expect(weeklyConsistency(s, now, w)).toEqual([{ weekStart: "2027-01-04", weekEnd: "2027-01-10", planned: 3, studied: 3, completed: 3, minutes: 135, inProgress: true }]);
    expect(weeklyReport(s, now).figures).toMatchObject({ daysCompleted: [1, 2, 3], plannedDates: 3, studiedDates: 3, answers: 1 });
  });
});
