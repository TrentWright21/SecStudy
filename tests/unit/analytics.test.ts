// Fixed data in, figures out: every analytics number is checked against a small history built with the app's own state functions.
process.env.TZ = "UTC";

import { describe, expect, it } from "vitest";
import { BLUEPRINT, EXAM_FORM_BY_ID, FLASHCARDS, QUESTIONS, QUESTION_BY_ID } from "@/lib/content";
import {
  ALL,
  DEFAULT_ANALYTICS_FILTER,
  OTHER_TIME,
  accuracyByConcept,
  accuracyByDifficulty,
  accuracyByDomain,
  accuracyByObjective,
  activityDates,
  analyticsWindow,
  cleanFilter,
  completionEstimate,
  dailyCompletion,
  domainMastery,
  examTrend,
  filterObjectiveIds,
  flashcardReviews,
  masteryCells,
  masteryStep,
  missedConcepts,
  overallAccuracy,
  pbqTrend,
  scopedAttempts,
  studyMinutesByDay,
  studyTimeByTopic,
  topicFilterLabel,
  weekStartOf,
  weeklyConsistency,
} from "@/lib/analytics/analytics";
import { REPORT_RULES, reportText, shortDay, weeklyReport } from "@/lib/analytics/weekly-report";
import { addCustomCard, answerExam, introduceCards, openExam, recordAttempt, reviewCard, startExam, startSession, submitExam } from "@/lib/state/actions";
import { initialState } from "@/lib/state/initial";
import type { AppState } from "@/lib/state/types";
import { HISTORY_CARDS, HISTORY_NOW, HISTORY_QUESTIONS, answer, at, practice, studyDay, studyHistory, wrongOf } from "../helpers/analytics-history";

const NOW = HISTORY_NOW;
const Q11 = HISTORY_QUESTIONS;
const CARDS = HISTORY_CARDS;
/** The fixed history in tests/helpers/analytics-history.ts, on an empty state. */
const history = () => studyHistory(initialState(at("2027-01-04", "08:00")));
const S = history();
const whole = analyticsWindow(S, NOW, "all");

describe("filters and the date window", () => {
  it("covers 7 days, 30 days or the whole study period, always ending today", () => {
    expect(analyticsWindow(S, NOW, "7d")).toMatchObject({ from: "2027-01-06", to: "2027-01-12" });
    expect(analyticsWindow(S, NOW, "7d").dates).toHaveLength(7);
    expect(analyticsWindow(S, NOW, "30d").dates).toHaveLength(30);
    expect(whole).toMatchObject({ from: "2027-01-04", to: "2027-01-12" });
    expect(whole.dates).toHaveLength(9);
  });

  it("starts the whole period at the first activity when that is before the plan's start, and at today when there is nothing", () => {
    const late = { ...S, settings: { ...S.settings, startDate: "2027-01-08" } };
    expect(analyticsWindow(late, NOW, "all").from).toBe("2027-01-04");
    const fresh = initialState(NOW);
    const future = { ...fresh, settings: { ...fresh.settings, startDate: "2027-02-01" } };
    expect(analyticsWindow(future, NOW, "all")).toMatchObject({ from: "2027-01-12", to: "2027-01-12" });
  });

  it("cleans a filter: an objective sets its domain, and unknown ids fall back to all", () => {
    expect(cleanFilter({ range: "7d", domain: ALL, objective: "2.3" })).toEqual({ range: "7d", domain: "2", objective: "2.3" });
    expect(cleanFilter({ range: "x" as never, domain: "9", objective: "9.9" })).toEqual(DEFAULT_ANALYTICS_FILTER);
    expect(filterObjectiveIds(DEFAULT_ANALYTICS_FILTER)).toBeNull();
    expect(filterObjectiveIds({ ...DEFAULT_ANALYTICS_FILTER, domain: "1" })).toEqual(BLUEPRINT.objectives.filter((o) => o.domain === "1").map((o) => o.id));
    expect(filterObjectiveIds({ ...DEFAULT_ANALYTICS_FILTER, domain: "1", objective: "1.2" })).toEqual(["1.2"]);
    expect(topicFilterLabel(DEFAULT_ANALYTICS_FILTER)).toBeNull();
    expect(topicFilterLabel({ ...DEFAULT_ANALYTICS_FILTER, domain: "4" })).toBe("domain 4.0");
  });

  it("starts a week on Monday", () => {
    expect(weekStartOf("2027-01-04")).toBe("2027-01-04");
    expect(weekStartOf("2027-01-10")).toBe("2027-01-04");
    expect(weekStartOf("2027-01-12")).toBe("2027-01-11");
  });
});

describe("study time", () => {
  const minutes = (ids: string[] | null) => Object.fromEntries(studyMinutesByDay(S, NOW, whole, ids).filter((d) => d.minutes).map((d) => [d.date, d.minutes]));

  it("adds up the study-day timer per date", () => {
    expect(minutes(null)).toEqual({ "2027-01-04": 60, "2027-01-05": 30, "2027-01-08": 40, "2027-01-11": 80 });
    expect(studyMinutesByDay(S, NOW, whole, null)).toHaveLength(9);
  });

  it("gives a topic the share of each session that its study day teaches", () => {
    expect(minutes(["1.1"])).toEqual({ "2027-01-08": 40, "2027-01-11": 50 });
    expect(minutes(["1.2"])).toEqual({ "2027-01-11": 30 });
    expect(minutes(["3.1"])).toEqual({});
  });

  it("splits a day that teaches three objectives evenly between them", () => {
    const s = studyDay(S, 11, "2027-01-12", 60, "09:00");
    const rows = studyTimeByTopic(s, NOW, analyticsWindow(s, NOW, "all"), { ...DEFAULT_ANALYTICS_FILTER, domain: "1" });
    expect(rows.map((r) => [r.id, r.minutes])).toEqual([
      ["1.1", 110],
      ["1.2", 50],
      ["1.3", 20],
    ]);
  });

  it("breaks time down by domain, by objective in a domain, or to one objective", () => {
    const byDomain = studyTimeByTopic(S, NOW, whole, DEFAULT_ANALYTICS_FILTER);
    expect(byDomain.map((r) => [r.id, r.minutes])).toEqual([
      ["1", 120],
      ["2", 0],
      ["3", 0],
      ["4", 0],
      ["5", 0],
      [OTHER_TIME, 90],
    ]);
    expect(byDomain.reduce((n, r) => n + r.minutes, 0)).toBe(210);
    expect(studyTimeByTopic(S, NOW, whole, { range: "all", domain: "1", objective: "1.1" })).toEqual([{ id: "1.1", label: expect.stringContaining("1.1 "), minutes: 90 }]);
  });

  it("counts a session that is still running up to now", () => {
    const s = startSession(S, 7, at("2027-01-12", "14:30"));
    expect(studyMinutesByDay(s, NOW, whole, null).at(-1)).toEqual({ date: "2027-01-12", minutes: 30 });
  });
});

describe("consistency against the plan", () => {
  it("knows which dates had anything recorded", () => {
    expect([...activityDates(S, NOW)].sort()).toEqual(["2027-01-04", "2027-01-05", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-11"]);
  });

  it("counts each week whole: planned dates, dates studied, study days completed and minutes", () => {
    expect(weeklyConsistency(S, NOW, whole)).toEqual([
      { weekStart: "2027-01-04", weekEnd: "2027-01-10", planned: 5, studied: 5, completed: 3, minutes: 130, inProgress: false },
      { weekStart: "2027-01-11", weekEnd: "2027-01-17", planned: 2, studied: 1, completed: 2, minutes: 80, inProgress: true },
    ]);
    // The last 7 days start on a Wednesday, and the week they start in is still shown whole.
    expect(weeklyConsistency(S, NOW, analyticsWindow(S, NOW, "7d"))[0]).toMatchObject({ weekStart: "2027-01-04", planned: 5, minutes: 130 });
  });

  it("gives every date a status and leaves today out of the rate while it is pending", () => {
    const d = dailyCompletion(S, NOW, whole);
    expect(d.days.map((x) => x.status)).toEqual(["completed", "completed", "missed", "studied", "completed", "extra", "rest", "completed", "pending"]);
    expect(d.days[7].completedDays).toEqual([5, 6]);
    expect(d).toMatchObject({ planned: 6, completed: 4, rate: 67 });
  });

  it("plans nothing before the start date, on or after the exam date, or after the last study day is done", () => {
    const before = { ...S, settings: { ...S.settings, startDate: "2027-01-11" } };
    expect(dailyCompletion(before, NOW, whole).days.slice(0, 5).every((d) => !d.planned)).toBe(true);
    const examToday = { ...S, settings: { ...S.settings, examDate: "2027-01-12" } };
    expect(dailyCompletion(examToday, NOW, whole).days.at(-1)).toMatchObject({ planned: false, status: "rest" });
    expect(dailyCompletion(initialState(NOW), NOW, analyticsWindow(initialState(NOW), NOW, "7d"))).toMatchObject({ planned: 0, rate: null });
  });
});

describe("question accuracy", () => {
  // Two more answers on Jan 11: an advanced question on 2.2 right, and a multiple-response question on 1.1 half right.
  const hard = QUESTIONS.find((q) => q.objectiveId === "2.2" && q.difficulty === "advanced" && q.pool === "practice")!;
  const multi = QUESTIONS.find((q) => q.objectiveId === "1.1" && q.type === "multiple" && q.pool !== "mock")!;
  const prereq = QUESTIONS.find((q) => q.objectiveId === "0.1")!;
  let s = answer(S, hard.id, true, at("2027-01-11", "18:00"));
  s = recordAttempt(s, { questionId: multi.id, selected: [multi.correct[0]], context: "quiz", ms: 1000 }, at("2027-01-11", "18:01")).state;
  s = answer(s, prereq.id, false, at("2027-01-11", "18:02"));
  const all = scopedAttempts(s, whole, null);
  const partial = s.attempts.find((a) => a.questionId === multi.id)!;

  it("leaves prerequisite answers out and keeps to the window and topic", () => {
    expect(s.attempts).toHaveLength(6);
    expect(all).toHaveLength(5);
    expect(scopedAttempts(s, whole, ["2.2"])).toHaveLength(1);
    expect(scopedAttempts(s, { from: "2027-01-08", to: "2027-01-12", dates: [] }, null)).toHaveLength(2);
  });

  it("scores accuracy as credit earned, with partial credit, and counts fully correct answers apart", () => {
    expect(partial.correct).toBe(false);
    expect(partial.score).toBeGreaterThan(0);
    expect(partial.score).toBeLessThan(1);
    const credit = 3 + partial.score;
    expect(overallAccuracy(all)).toEqual({ id: "all", label: "All answers", n: 5, correct: 3, pct: Math.round((credit / 5) * 100) });
    const d1 = accuracyByDomain(all)[0];
    expect(d1).toMatchObject({ id: "1", n: 4, correct: 2, pct: Math.round(((2 + partial.score) / 4) * 100) });
    expect(accuracyByDomain(all)[1]).toMatchObject({ id: "2", n: 1, correct: 1, pct: 100 });
    expect(accuracyByDomain(all)[2]).toMatchObject({ id: "3", n: 0, pct: null });
  });

  it("lists every objective in scope, with or without answers", () => {
    expect(accuracyByObjective(all, null)).toHaveLength(BLUEPRINT.objectives.length);
    const d1 = accuracyByObjective(all, filterObjectiveIds({ ...DEFAULT_ANALYTICS_FILTER, domain: "1" }));
    expect(d1.map((r) => [r.id, r.n])).toEqual([
      ["1.1", 4],
      ["1.2", 0],
      ["1.3", 0],
    ]);
  });

  it("splits by difficulty and, inside an objective, by the question's topic", () => {
    const byDifficulty = accuracyByDifficulty(all);
    expect(byDifficulty.map((r) => r.label)).toEqual(["Foundational", "Intermediate", "Advanced", "Exam level"]);
    expect(byDifficulty.reduce((n, r) => n + r.n, 0)).toBe(5);
    expect(byDifficulty.find((r) => r.id === "advanced")!.n).toBeGreaterThanOrEqual(1);
    const concepts = accuracyByConcept(all, "1.1");
    expect(concepts.reduce((n, r) => n + r.n, 0)).toBe(4);
    for (const c of concepts) expect(QUESTIONS.some((q) => q.objectiveId === "1.1" && q.topic === c.label)).toBe(true);
  });

  it("ranks the concepts missed most often", () => {
    // Miss the same question twice more, so its topic leads.
    let t = answer(s, Q11[2].id, false, at("2027-01-11", "19:00"));
    t = answer(t, Q11[2].id, false, at("2027-01-12", "09:00"));
    const missed = missedConcepts(scopedAttempts(t, whole, null));
    expect(missed[0]).toMatchObject({ objectiveId: "1.1", topic: QUESTION_BY_ID.get(Q11[2].id)!.topic, questions: 1 });
    expect(missed[0].misses).toBeGreaterThanOrEqual(3);
    expect(missed[0].lastMissedAt).toBe(at("2027-01-12", "09:00").toISOString());
    expect(missed.every((c) => c.misses > 0 && c.misses <= c.attempts)).toBe(true);
    expect(missed.map((c) => c.misses)).toEqual([...missed.map((c) => c.misses)].sort((a, b) => b - a));
    expect(missedConcepts(scopedAttempts(t, whole, ["2.2"]))).toEqual([]);
    expect(missedConcepts(scopedAttempts(t, whole, null), 1)).toHaveLength(1);
  });
});

describe("flashcard reviews", () => {
  it("counts reviews per date and judges recall only on cards seen before", () => {
    const r = flashcardReviews(S, whole, null);
    expect(r).toMatchObject({ reviews: 6, repeat: 3, recalled: 2, recallPct: 67 });
    expect(r.days.find((d) => d.date === "2027-01-08")).toEqual({ date: "2027-01-08", reviews: 3, repeat: 0, recalled: 0, recallPct: null });
    expect(r.days.find((d) => d.date === "2027-01-09")).toEqual({ date: "2027-01-09", reviews: 3, repeat: 3, recalled: 2, recallPct: 67 });
  });

  it("keeps to the chosen topic, which leaves the learner's own cards out", () => {
    const made = addCustomCard(S, { front: "My own question", back: "My own answer", note: "", objectiveId: "1.1", questionId: null }, at("2027-01-09", "16:00"));
    let s = reviewCard(made.state, made.cardId!, "good", at("2027-01-09", "16:01"));
    s = reviewCard(s, made.cardId!, "good", at("2027-01-11", "16:01"));
    expect(flashcardReviews(s, whole, null)).toMatchObject({ reviews: 8, repeat: 4, recalled: 3 });
    expect(flashcardReviews(s, whole, ["1.1"])).toMatchObject({ reviews: 6, repeat: 3, recalled: 2 });
    expect(flashcardReviews(s, whole, ["1.2"])).toMatchObject({ reviews: 0, recallPct: null });
  });
});

describe("mock exams and PBQs", () => {
  /** Sit a form, missing every question on one objective. The PBQs that open it are left blank. */
  function sit(s: AppState, formId: string, missObjective: string | null, start: Date): AppState {
    s = startExam(s, { formId, mode: "realistic" }, start);
    for (const id of openExam(s)!.questionIds) s = answerExam(s, id, QUESTION_BY_ID.get(id)!.objectiveId === missObjective ? wrongOf(id) : QUESTION_BY_ID.get(id)!.correct, start);
    return submitExam(s, new Date(start.getTime() + 80 * 60_000));
  }
  const form = EXAM_FORM_BY_ID.get("mock-1")!;
  const n41 = form.questionIds.filter((id) => QUESTION_BY_ID.get(id)!.objectiveId === "4.1").length;
  let s = sit(S, "mock-1", "4.1", at("2027-01-09", "10:00"));
  s = sit(s, "mock-1", null, at("2027-01-11", "10:00"));

  it("plots each sitting's share fully correct, and marks a repeat of the same form", () => {
    expect(n41).toBeGreaterThan(0);
    const trend = examTrend(s, whole, null);
    expect(trend.map((p) => [p.n, p.date, p.total, p.correct, p.firstSitting])).toEqual([
      [1, "2027-01-09", 90, 90 - n41, true],
      [2, "2027-01-11", 90, 90, false],
    ]);
    expect(trend[0].pct).toBe(Math.round(((90 - n41) / 90) * 100));
    expect(trend[0].title).toBe(form.title);
  });

  it("narrows a sitting to the chosen topic and keeps its number when the window leaves others out", () => {
    expect(examTrend(s, whole, ["4.1"]).map((p) => [p.total, p.correct, p.pct])).toEqual([
      [n41, 0, 0],
      [n41, n41, 100],
    ]);
    const domain4 = filterObjectiveIds({ ...DEFAULT_ANALYTICS_FILTER, domain: "4" })!;
    const inDomain = form.questionIds.filter((id) => QUESTION_BY_ID.get(id)!.domain === "4").length;
    expect(examTrend(s, whole, domain4)[0]).toMatchObject({ total: inDomain, correct: inDomain - n41 });
    const late = { from: "2027-01-10", to: "2027-01-12", dates: [] };
    expect(examTrend(s, late, null).map((p) => p.n)).toEqual([2]);
  });

  it("lists submitted PBQs in the window, by topic when one is chosen", () => {
    const all = pbqTrend(s, whole, null);
    expect(all).toHaveLength(form.pbqIds.length * 2);
    expect(all.every((o) => o.mode === "exam")).toBe(true);
    const ids = all[0].objectiveIds;
    expect(pbqTrend(s, whole, ids).length).toBeGreaterThanOrEqual(2);
    expect(pbqTrend(s, { from: "2027-01-12", to: "2027-01-12", dates: [] }, null)).toEqual([]);
    expect(pbqTrend(S, whole, null)).toEqual([]);
  });

  it("counts mock exam answers in question accuracy on the day the exam was submitted", () => {
    const day = { from: "2027-01-09", to: "2027-01-09", dates: ["2027-01-09"] };
    expect(overallAccuracy(scopedAttempts(s, day, null))).toMatchObject({ n: 90, correct: 90 - n41 });
    expect(overallAccuracy(scopedAttempts(s, day, ["4.1"]))).toMatchObject({ n: n41, correct: 0, pct: 0 });
  });
});

describe("mastery views", () => {
  it("has one cell per objective and one row per domain, with no score before there is evidence", () => {
    const fresh = initialState(NOW);
    const cells = masteryCells(fresh, NOW, null);
    expect(cells).toHaveLength(BLUEPRINT.objectives.length);
    expect(cells.every((c) => c.score === null && c.step === 0 && c.level === "not-started")).toBe(true);
    expect(domainMastery(fresh, NOW).map((d) => d.score)).toEqual([null, null, null, null, null]);
    expect(masteryCells(S, NOW, ["1.1", "1.2"]).map((c) => c.objectiveId)).toEqual(["1.1", "1.2"]);
  });

  it("scores an objective once it has three distinct questions", () => {
    const cell = masteryCells(S, NOW, ["1.1"])[0];
    expect(cell.distinctQuestions).toBe(3);
    expect(cell.score).not.toBeNull();
    expect(cell.step).toBe(masteryStep(cell.score));
    expect(domainMastery(S, NOW)[0]).toMatchObject({ domainId: "1", covered: 1, total: 3 });
  });

  it("cuts the colour steps at the mastery levels' own thresholds", () => {
    expect([null, 0, 39, 40, 59, 60, 74, 75, 89, 90, 100].map(masteryStep)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
});

describe("the completion estimate", () => {
  it("reads the plan's last study day and projects the pace of the last 14 days", () => {
    const e = completionEstimate(S, NOW);
    expect(e).toMatchObject({ totalDays: 60, completedDays: 5, remainingDays: 55, examDate: "2027-03-06" });
    // 55 study days left and only 39 weekdays before the exam: the plan doubles up and ends the day before the exam.
    expect(e.plan).toMatchObject({ date: "2027-03-05", daysBeforeExam: 1, overloaded: true });
    expect(e.plan.suggestedExamDate).not.toBeNull();
    // 5 study days in 14 days is 2.5 a week; 55 more at that rate take 154 days.
    expect(e.pace).toEqual({ completedInWindow: 5, perWeek: 2.5, date: "2027-06-15", daysBeforeExam: -101 });
  });

  it("gives no pace date when no study day was completed in the last 14 days", () => {
    const later = at("2027-02-01");
    expect(completionEstimate(S, later).pace).toEqual({ completedInWindow: 0, perWeek: 0, date: null, daysBeforeExam: null });
    expect(completionEstimate(initialState(NOW), NOW)).toMatchObject({ completedDays: 0, remainingDays: 60, pace: { date: null } });
  });

  it("reports the last completion once every study day is done", () => {
    let s = initialState(at("2027-01-04", "08:00"));
    for (let day = 1; day <= 60; day++) s = studyDay(s, day, "2027-01-0" + (4 + (day % 5)), 1, `${String(8 + (day % 10)).padStart(2, "0")}:${String(day % 60).padStart(2, "0")}`);
    const e = completionEstimate(s, NOW);
    expect(e).toMatchObject({ completedDays: 60, remainingDays: 0 });
    expect(e.plan.date).toBe("2027-01-08");
    expect(e.pace.date).toBe("2027-01-08");
    // Nothing is planned after the last study day was completed.
    expect(dailyCompletion(s, NOW, analyticsWindow(s, NOW, "all")).days.filter((d) => d.date > "2027-01-08").every((d) => !d.planned)).toBe(true);
  });
});

describe("the weekly progress report", () => {
  it("reports last week from the record alone", () => {
    const r = weeklyReport(S, NOW, 1);
    expect(r).toMatchObject({ weekStart: "2027-01-04", weekEnd: "2027-01-10", through: "2027-01-10", inProgress: false, empty: false });
    expect(r.figures).toMatchObject({ minutes: 130, plannedMinutes: 300, plannedDates: 5, studiedDates: 4, daysCompleted: [1, 2, 4], answers: 3, accuracyPct: 67, reviews: 6, repeatReviews: 3, recallPct: 67, exams: [], pbqs: 0, pbqAveragePct: null });
    expect(r.achievements.map((x) => x.text)).toEqual(["Completed 3 study days: Day 1, 2 and 4."]);
    expect(r.missedGoals.map((x) => x.text)).toEqual([
      "No study recorded on 1 planned day: Wed Jan 6.",
      "Studied but did not complete a study day on Thu Jan 7.",
      "Completed 3 of the 5 study days planned.",
      "Timed study was 130 minutes against 300 planned (60 a day on 5 planned days).",
    ]);
    expect(r.weakAreas).toHaveLength(1);
    expect(r.weakAreas[0].text).toMatch(/^1\.1 .+: 67% credit over 3 answers this week\.$/);
    expect(r.weakAreas[0].link).toEqual({ href: "/questions?objective=1.1", label: "Questions on 1.1" });
    // The plan is behind (55 study days, 39 weekdays left), so that leads; then the weak objective.
    expect(r.adjustments[0].text).toContain("You have 55 study sessions left");
    expect(r.adjustments[0].link?.href).toBe("/settings");
    expect(r.adjustments[1]).toEqual({ text: "Re-read the lesson for 1.1 and take a short quiz on it before new material.", link: { href: "/questions?objective=1.1", label: "Quiz on 1.1" } });
    expect(r.adjustments).toHaveLength(2);
  });

  it("reports this week so far, without holding today against the plan", () => {
    const r = weeklyReport(S, NOW);
    expect(r).toMatchObject({ weekStart: "2027-01-11", weekEnd: "2027-01-17", through: "2027-01-12", inProgress: true });
    expect(r.figures).toMatchObject({ minutes: 80, plannedMinutes: 60, plannedDates: 1, studiedDates: 1, daysCompleted: [5, 6], answers: 0, accuracyPct: null });
    expect(r.achievements.map((x) => x.text)).toEqual([
      "Completed 2 study days: Day 5 and 6.",
      "Completed a study day on every planned day so far (1 of 1).",
      "Studied 80 minutes on the timer against 60 planned.",
    ]);
    expect(r.missedGoals).toEqual([]);
    // No answers this week: the weak areas come from mastery over the whole history, and say so.
    expect(r.weakAreas[0].text).toContain("from your whole history");
    expect(r.weakAreas[0].text).toMatch(/^1\.1 /);
  });

  it("names achievements only when their thresholds are met", () => {
    let s = S;
    const pool = [...practice("2.2"), ...practice("2.1"), ...practice("2.3")].slice(0, REPORT_RULES.accuracyMinAnswers);
    expect(pool).toHaveLength(REPORT_RULES.accuracyMinAnswers);
    pool.forEach((q, i) => (s = answer(s, q.id, i >= 2, at("2027-01-11", "20:00"), i < 3 ? "high" : null)));
    for (let i = 0; i < 20; i++) s = reviewCard(s, CARDS[i % 3], "good", at("2027-01-12", "10:00"));
    const r = weeklyReport(s, NOW);
    expect(r.figures).toMatchObject({ answers: 20, accuracyPct: 90, repeatReviews: 20, recallPct: 100 });
    expect(r.achievements.map((x) => x.text)).toContain("Answered 20 questions with 90% credit.");
    expect(r.achievements.map((x) => x.text)).toContain("Recalled 100% of the 20 flashcards you had seen before, at or above the 85% benchmark.");
    // One fewer answer and the accuracy line is not earned.
    const fewer = { ...s, attempts: s.attempts.slice(0, -1) };
    expect(weeklyReport(fewer, NOW).achievements.some((x) => x.text.startsWith("Answered"))).toBe(false);
    // Two confident misses are under the threshold of three; a third brings the adjustment.
    expect(r.adjustments.some((x) => x.text.includes("high confidence"))).toBe(false);
    const third = answer(s, practice("3.1")[0].id, false, at("2027-01-12", "11:00"), "high");
    expect(weeklyReport(third, NOW).adjustments.some((x) => x.text.startsWith("3 answers you marked as high confidence were wrong"))).toBe(true);
  });

  it("calls out poor recall and a backlog of due cards", () => {
    let s = S;
    for (let i = 0; i < 20; i++) s = reviewCard(s, CARDS[i % 3], i % 2 ? "again" : "good", at("2027-01-11", "10:00"));
    const r = weeklyReport(s, NOW);
    expect(r.figures.recallPct).toBe(50);
    expect(r.adjustments.some((x) => x.text.startsWith("Flashcard recall was 50% over 20 repeat reviews, under the 85% benchmark."))).toBe(true);
    const many = introduceCards(
      S,
      FLASHCARDS.filter((f) => f.objectiveId === "1.3")
        .slice(0, 30)
        .map((f) => f.id),
      at("2027-01-11", "10:00"),
    );
    expect(weeklyReport(many, NOW).adjustments.some((x) => / flashcards are due now\./.test(x.text))).toBe(true);
  });

  it("says so when nothing was recorded, and suggests no change when nothing calls for one", () => {
    const fresh = initialState(at("2027-01-11", "08:00"));
    const r = weeklyReport(fresh, NOW);
    expect(r.empty).toBe(true);
    expect(r.achievements).toEqual([]);
    expect(r.adjustments).toEqual([{ text: "Nothing is recorded for this week yet. Start with today's session.", link: { href: "/today", label: "Open today's session" } }]);
    expect(weeklyReport(fresh, NOW, 1).adjustments).toEqual([{ text: "Nothing was recorded in this week." }]);
    // A full week on plan with every day allowed: nothing to adjust.
    let s = initialState(at("2027-01-11", "08:00"));
    s = studyDay(s, 1, "2027-01-11", 60);
    expect(weeklyReport(s, NOW).adjustments).toEqual([{ text: "Nothing in this week's record calls for a change. Keep the current plan." }]);
  });

  it("writes the report as plain text", () => {
    const text = reportText(weeklyReport(S, NOW, 1));
    expect(text.split("\n")[0]).toBe("Weekly progress report: Mon Jan 4 to Sun Jan 10, 2027");
    for (const heading of ["Achievements", "Missed goals", "Weak areas", "Recommended adjustments"]) expect(text).toContain(`\n${heading}\n- `);
    expect(text).toContain("Timed study: 130 minutes (planned 300)");
    expect(text).toContain("Study days completed: 3 (Day 1, 2 and 4)");
    expect(text).toContain("Flashcards: 6 reviews, 67% recalled of 3 seen before");
    expect(text).not.toMatch(/[–—]/);
    expect(reportText(weeklyReport(S, NOW)).split("\n")[0]).toBe("Weekly progress report: Mon Jan 11 to Sun Jan 17, 2027 (in progress, through Tue Jan 12)");
    expect(shortDay("2027-03-06")).toBe("Sat Mar 6");
  });
});
