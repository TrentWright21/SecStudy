// The Exam Readiness figures, checked against the small fixed history the analytics tests use.
process.env.TZ = "UTC";

import { describe, expect, it } from "vitest";
import { BLUEPRINT, EXAM_FORMS, LESSONS, QUESTIONS } from "@/lib/content";
import {
  READINESS_RULES,
  coverageSummary,
  domainReadiness,
  objectiveReadiness,
  overallReadiness,
  practiceExamAverage,
  readinessBenchmarks,
  recommendedActions,
  studyAreas,
  taughtObjectiveIds,
  unseenByWeek,
  type Benchmark,
  type Verdict,
} from "@/lib/readiness/readiness";
import { completeLesson, recordAttempt } from "@/lib/state/actions";
import { weakAreas } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import type { AppState } from "@/lib/state/types";
import { HISTORY_NOW, HISTORY_QUESTIONS, answer, at, practice, studyDay, studyHistory } from "../helpers/analytics-history";
import { sitForm } from "../helpers/sittings";

const NOW = HISTORY_NOW;
const EMPTY = initialState(NOW);
/** Study days 1, 2, 4, 5 and 6 done; three answers on 1.1 (two right); three cards reviewed twice (one forgotten). */
const S = studyHistory(initialState(at("2027-01-04", "08:00")));
/** The same, plus mock exam 1 sat on Jan 12 with three misses on 4.1, two on 2.5 and one on 3.2. */
const missed = (o: string, n: number) => (o === "4.1" && n < 3) || (o === "2.5" && n < 2) || (o === "3.2" && n < 1);
const SAT = sitForm(S, "mock-1", missed, at("2027-01-12", "10:00"));

const verdicts = (s: AppState) => Object.fromEntries(readinessBenchmarks(s, NOW).map((b) => [b.id, b.verdict]));
const bench = (s: AppState, id: string) => readinessBenchmarks(s, NOW).find((b) => b.id === id)!;
const made = (list: Verdict[]): Benchmark[] => list.map((verdict, i) => ({ id: "evidence", short: `b${i}`, title: `b${i}`, detail: "", verdict }));

describe("benchmarks", () => {
  it("lists six, and none can be measured on an empty record", () => {
    const rows = readinessBenchmarks(EMPTY, NOW);
    expect(rows.map((b) => b.id)).toEqual(["evidence", "domains", "mock", "pbq", "recall", "unseen"]);
    expect(rows.every((b) => b.verdict === "no-data")).toBe(true);
    expect(rows.every((b) => b.short.length > 0 && b.title.length > 0 && b.detail.length > 0)).toBe(true);
  });

  it("judges recall and unseen questions as soon as there is any evidence, and leaves the rest unmeasured", () => {
    expect(verdicts(S)).toEqual({ evidence: "no-data", domains: "no-data", mock: "no-data", pbq: "no-data", recall: "not-met", unseen: "not-met" });
    expect(bench(S, "evidence").detail).toBe("0 of 27 objectives have 6+ distinct practice questions answered (diagnostic excluded).");
    expect(bench(S, "domains").detail).toBe("1 of 5 domains have mastery evidence so far.");
    // Three repeat reviews, one forgotten; three first attempts, one wrong.
    expect(bench(S, "recall").detail).toBe("67% of 3 reviews were recalled (rated Hard, Good or Easy).");
    expect(bench(S, "unseen").detail).toBe("67% across 3 first attempt(s).");
  });

  it("counts one mock exam sitting toward the two that are needed, and its untouched PBQs as zeros", () => {
    expect(verdicts(SAT).mock).toBe("no-data");
    expect(bench(SAT, "mock").detail).toBe("First sittings only, newest first: 93% (84 of 90). 1 reached 85%. At least 2 sittings are needed.");
    expect(bench(SAT, "pbq").verdict).toBe("not-met");
    expect(bench(SAT, "pbq").detail).toContain("0% average across 3 PBQ(s). At least 8 are needed.");
  });

  it("uses the thresholds in READINESS_RULES in its wording", () => {
    expect(bench(EMPTY, "domains").title).toBe(`No domain below ${READINESS_RULES.domainPct}% mastery`);
    expect(bench(EMPTY, "unseen").title).toBe("Success on unseen questions (85%+ over 100+ first attempts)");
    expect(bench(EMPTY, "recall").title).toBe("Good flashcard retention (85%+ recalled in the last 30 days)");
  });
});

describe("the overall indicator", () => {
  it("is a count of benchmarks met and says what the others are", () => {
    const o = overallReadiness(readinessBenchmarks(S, NOW));
    expect(o).toMatchObject({ total: 6, met: 0, notMet: 2, noData: 4, state: "in-progress", headline: "0 of 6 benchmarks met" });
    expect(o.detail).toMatch(/^2 not met, 4 not measurable yet\./);
  });

  it("says nothing can be judged on an empty record", () => {
    const o = overallReadiness(readinessBenchmarks(EMPTY, NOW));
    expect(o).toMatchObject({ met: 0, notMet: 0, noData: 6, state: "nothing-yet", headline: "0 of 6 benchmarks met" });
    expect(o.detail).toMatch(/^None of the benchmarks can be measured yet\./);
  });

  it("reports all met only when every benchmark is met", () => {
    expect(overallReadiness(made(["met", "met", "met", "met", "met", "no-data"]))).toMatchObject({ state: "in-progress", headline: "5 of 6 benchmarks met" });
    expect(overallReadiness(made(["met", "met", "met", "met", "met", "no-data"])).detail).toMatch(/^1 not measurable yet\./);
    expect(overallReadiness(made(["met", "met", "met", "met", "met", "met"]))).toMatchObject({ state: "all-met", headline: "All 6 benchmarks met" });
  });

  it("never words the result as a score, a chance or a prediction of passing", () => {
    const cases = [EMPTY, S, SAT].map((s) => overallReadiness(readinessBenchmarks(s, NOW))).concat(overallReadiness(made(["met", "met", "met", "met", "met", "met"])));
    for (const o of cases) {
      expect(`${o.headline} ${o.detail}`).not.toMatch(/%|probab|chance|likely|will pass|ready to pass|guarantee/i);
    }
    expect(overallReadiness(made(["met", "met", "met", "met", "met", "met"])).detail).toContain("it does not predict a result");
  });
});

describe("readiness by domain", () => {
  it("gives each domain its mastery, its evidence and its verdict against 80%", () => {
    const { rows, exam } = domainReadiness(S, NOW);
    expect(exam).toBeNull();
    expect(rows.map((d) => d.domainId)).toEqual(["1", "2", "3", "4", "5"]);
    expect(rows.map((d) => d.weight)).toEqual([16, 24, 19, 27, 14]);
    expect(rows.map((d) => d.objectives)).toEqual([3, 6, 4, 8, 6]);
    expect(rows[0]).toMatchObject({ scored: 1, evidenced: 0, exam: null, verdict: "not-met" });
    expect(rows[0].score).toBeGreaterThan(0);
    expect(rows[0].score).toBeLessThan(80);
    expect(rows.slice(1).every((d) => d.score === null && d.verdict === "no-data")).toBe(true);
  });

  it("adds each domain's share of the latest mock exam", () => {
    const { rows, exam } = domainReadiness(SAT, NOW);
    expect(exam).toEqual({ title: "Mock exam 1", date: "2027-01-12" });
    // The form holds 14, 22, 17, 24 and 13 questions by domain; the misses were 0, 2, 1, 3 and 0.
    expect(rows.map((d) => d.exam)).toEqual([
      { correct: 14, total: 14, pct: 100 },
      { correct: 20, total: 22, pct: 91 },
      { correct: 16, total: 17, pct: 94 },
      { correct: 21, total: 24, pct: 88 },
      { correct: 13, total: 13, pct: 100 },
    ]);
  });

  it("takes the latest sitting, even a repeat of a form", () => {
    const again = sitForm(SAT, "mock-1", () => false, at("2027-01-12", "13:00"));
    expect(domainReadiness(again, NOW).rows.map((d) => d.exam?.pct)).toEqual([100, 100, 100, 100, 100]);
  });
});

describe("practice exam average", () => {
  it("averages first sittings only, as a raw percentage", () => {
    expect(practiceExamAverage(S)).toEqual({ sittings: 0, pct: null });
    // 84 of 90 on mock exam 1.
    expect(practiceExamAverage(SAT)).toEqual({ sittings: 1, pct: 93 });
    // A perfect repeat of the same form changes nothing; a first sitting of another form does.
    const repeat = sitForm(SAT, "mock-1", () => false, at("2027-01-12", "13:00"));
    expect(practiceExamAverage(repeat)).toEqual({ sittings: 1, pct: 93 });
    // 63 of 90 on mock exam 2 (one miss on each of the 27 objectives): the average of 84/90 and 63/90 is 82%.
    const second = sitForm(repeat, "mock-2", (_o, n) => n < 1, at("2027-01-12", "14:30"));
    expect(practiceExamAverage(second)).toEqual({ sittings: 2, pct: 82 });
  });
});

describe("objectives and coverage", () => {
  it("calls an objective taught only when every study day that teaches it is done", () => {
    expect([...taughtObjectiveIds(EMPTY)]).toEqual([]);
    // 1.1 is taught on Days 4 and 5, 1.2 on Day 6.
    expect([...taughtObjectiveIds(S)]).toEqual(["1.1", "1.2"]);
    const onlyDay4 = studyDay(initialState(at("2027-01-04", "08:00")), 4, "2027-01-08", 40);
    expect([...taughtObjectiveIds(onlyDay4)]).toEqual([]);
  });

  it("finds a teaching day for every objective, from the lessons and not from a day's review list", () => {
    const rows = objectiveReadiness(EMPTY, NOW);
    expect(rows).toHaveLength(27);
    expect(rows.every((r) => r.days.length > 0)).toBe(true);
    const days = (id: string) => rows.find((r) => r.objectiveId === id)!.days;
    expect(days("1.1")).toEqual([4, 5]);
    expect(days("1.3")).toEqual([7, 8, 9, 10]);
    // Day 50 lists every domain 5 objective for its quiz, but its lesson teaches 5.6.
    expect(days("5.1")).toEqual([45]);
    expect(days("5.6")).toEqual([50]);
  });

  it("marks evidence from six different questions", () => {
    const row = (s: AppState) => objectiveReadiness(s, NOW).find((r) => r.objectiveId === "1.1")!;
    expect(row(S)).toMatchObject({ distinctQuestions: 3, evidenced: false, taught: true, title: "Explain security concepts and controls" });
    let more = S;
    for (const q of practice("1.1").slice(3, 6)) more = answer(more, q.id, true, at("2027-01-12", "09:00"));
    expect(row(more)).toMatchObject({ distinctQuestions: 6, evidenced: true });
    // The same question again adds nothing.
    expect(row(answer(S, HISTORY_QUESTIONS[0].id, true, at("2027-01-12", "09:00")))).toMatchObject({ distinctQuestions: 3, evidenced: false });
  });

  it("summarizes how much of the course is done", () => {
    const c = coverageSummary(S, NOW);
    expect(c).toMatchObject({ daysCompleted: 5, totalDays: 60, lessonsCompleted: 0, objectivesTaught: 2, objectivesEvidenced: 0, totalObjectives: 27, daysToExam: 53, examDate: "2027-03-06" });
    // Exam lessons only: Day 3's prerequisite lesson is on no objective.
    expect(c.totalLessons).toBe(LESSONS.length - 1);
    let done = completeLesson(S, "les-1-1-cia-aaa", 0, at("2027-01-08"));
    done = completeLesson(done, "les-0-1-networking-foundations", 0, at("2027-01-08"));
    expect(coverageSummary(done, NOW).lessonsCompleted).toBe(1);
    expect(coverageSummary(EMPTY, NOW)).toMatchObject({ daysCompleted: 0, objectivesTaught: 0 });
  });
});

describe("unseen-question accuracy by week", () => {
  it("has a row for every week from the first answer to this week, with no percentage where nothing was answered", () => {
    expect(unseenByWeek(EMPTY, NOW)).toEqual([]);
    expect(unseenByWeek(S, NOW)).toEqual([
      { weekStart: "2027-01-04", n: 3, pct: 67 },
      { weekStart: "2027-01-11", n: 0, pct: null },
    ]);
  });

  it("counts first attempts only, and leaves out the diagnostic and prerequisite questions", () => {
    let s = answer(S, HISTORY_QUESTIONS[2].id, true, at("2027-01-12", "09:00")); // a repeat
    const diagnostic = QUESTIONS.find((q) => q.pool === "diagnostic")!;
    s = recordAttempt(s, { questionId: diagnostic.id, selected: diagnostic.correct, context: "diagnostic", ms: 1000 }, at("2027-01-12", "09:01")).state;
    const prerequisite = QUESTIONS.find((q) => q.objectiveId === "0.1")!;
    s = recordAttempt(s, { questionId: prerequisite.id, selected: prerequisite.correct, context: "quiz", ms: 1000 }, at("2027-01-12", "09:02")).state;
    expect(unseenByWeek(s, NOW)[1]).toEqual({ weekStart: "2027-01-11", n: 0, pct: null });
    const fresh = practice("1.1")[3];
    s = answer(s, fresh.id, true, at("2027-01-12", "09:03"));
    expect(unseenByWeek(s, NOW)[1]).toEqual({ weekStart: "2027-01-11", n: 1, pct: 100 });
  });

  it("counts a mock exam's questions in the week it was submitted", () => {
    expect(unseenByWeek(SAT, NOW)[1]).toEqual({ weekStart: "2027-01-11", n: 90, pct: 93 });
  });
});

describe("areas that need more study", () => {
  it("lists nothing on an empty record", () => {
    expect(studyAreas(EMPTY, NOW)).toEqual([]);
  });

  it("lists a weak objective with its mastery, and a taught objective with too few questions answered", () => {
    const areas = studyAreas(S, NOW);
    expect(areas.map((a) => a.objectiveId)).toEqual(["1.1", "1.2"]);
    expect(areas[0]).toMatchObject({ level: "developing", lessonId: "les-1-1-cia-aaa", title: "Explain security concepts and controls" });
    expect(areas[0].reasons).toEqual([`Mastery is ${areas[0].score}% (developing).`, "Taught, but only 3 of the 6 different questions needed are answered."]);
    expect(areas[1]).toMatchObject({ level: "not-started", score: null, lessonId: "les-1-2-change-management" });
    expect(areas[1].reasons).toEqual(["Taught, but only 0 of the 6 different questions needed are answered."]);
  });

  it("puts the Weak Areas list first in its own order, and names the three objectives missed most in the latest mock exam", () => {
    const areas = studyAreas(SAT, NOW);
    const weak = weakAreas(SAT, NOW).map((w) => w.m.objectiveId);
    expect(areas.slice(0, weak.length).map((a) => a.objectiveId)).toEqual(weak);
    const reasons = (id: string) => areas.find((a) => a.objectiveId === id)!.reasons;
    expect(reasons("4.1")).toContain("Mock exam 1: 3 of 5 questions missed.");
    expect(reasons("2.5")).toContain("Mock exam 1: 2 of 7 questions missed.");
    expect(reasons("3.2")).toContain("Mock exam 1: 1 of 4 questions missed.");
    expect(areas.filter((a) => a.reasons.some((r) => r.startsWith("Mock exam 1:")))).toHaveLength(READINESS_RULES.examObjectives);
    // An objective answered fully right, but on few questions, says why it is still listed.
    const held = areas.find((a) => a.level === "developing" && (a.score ?? 0) >= 75 && !a.reasons.some((r) => r.startsWith("Mock exam")))!;
    expect(held.reasons[0]).toMatch(/^Mastery is \d+%, but on \d different questions; 6 are needed before it counts as proficient\.$/);
    // No objective is listed twice, and every one gives a reason.
    expect(new Set(areas.map((a) => a.objectiveId)).size).toBe(areas.length);
    expect(areas.every((a) => a.reasons.length > 0)).toBe(true);
  });

  it("lists an objective for a wrong diagnostic answer when nothing else is known about it", () => {
    const q = QUESTIONS.find((x) => x.pool === "diagnostic" && x.objectiveId === "3.1")!;
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    const s = recordAttempt(EMPTY, { questionId: q.id, selected: [wrong], context: "diagnostic", ms: 1000 }, NOW).state;
    const areas = studyAreas(s, NOW);
    expect(areas.map((a) => a.objectiveId)).toEqual(["3.1"]);
    expect(areas[0].reasons).toEqual(["Diagnostic: 1 of 1 answered incorrectly."]);
  });
});

describe("recommended actions", () => {
  const ids = (s: AppState, now = NOW) => recommendedActions(s, now).map((a) => a.id);
  const action = (s: AppState, id: string, now = NOW) => recommendedActions(s, now).find((a) => a.id === id)!;

  it("starts an empty record on the course itself and nothing else", () => {
    expect(ids(EMPTY)).toEqual(["plan"]);
    expect(action(EMPTY, "plan")).toEqual({
      id: "plan",
      text: "Finish the course: 60 study days are left of 60. Several benchmarks cannot be met until the later days are done.",
      link: { href: "/today", label: "Today's session" },
    });
  });

  it("goes through the plan and then each benchmark that has something to act on, in a fixed order", () => {
    expect(ids(S)).toEqual(["plan", "evidence", "domains", "recall", "unseen"]);
    // 55 study days are left for 39 study dates, so the plan is overloaded.
    expect(action(S, "plan").text).toMatch(/^The plan no longer fits one session a day: 55 study days are left before the exam\./);
    expect(action(S, "plan").link).toEqual({ href: "/settings", label: "Adjust the plan" });
    expect(action(S, "evidence").text).toBe("Answer more practice questions on 2 objectives you have been taught but answered fewer than 6 different questions on: 1.1, 1.2.");
    expect(action(S, "evidence").link).toEqual({ href: "/questions?objective=1.1", label: "Quiz on 1.1" });
    expect(action(S, "domains").text).toMatch(/^Raise domain 1\.0 \(\d+%\) to 80% mastery\./);
    expect(action(S, "recall").text).toBe("Flashcard recall is under 85%. Review every day so cards come back before they fade; 1 card is due now.");
    expect(action(S, "unseen").text).toBe("Answer questions you have not seen before: 3 of the 100 first attempts needed are in.");
    expect(action(S, "unseen").link).toEqual({ href: "/questions?show=unseen", label: "Unseen questions" });
  });

  it("leaves mock exams and PBQs out while they are still ahead in the plan and none has been attempted", () => {
    expect(ids(S)).not.toContain("mock");
    expect(ids(S)).not.toContain("pbq");
  });

  it("names the next unseen mock exam after a sitting, and counts the PBQs still needed", () => {
    expect(action(SAT, "mock").text).toBe("Review the misses from your latest mock exam, then sit Mock exam 2, which you have not seen. 1 of the 2 sittings needed at 85% is in.");
    expect(action(SAT, "pbq").text).toBe("Do 5 more PBQs in exam mode. Only the first attempt at a PBQ counts, so pick ones you have not opened.");
  });

  it("says so when every form has been sat and the mock exam benchmark can no longer change", () => {
    let s = S;
    EXAM_FORMS.forEach((f, i) => {
      // Every sitting misses the first two questions of each objective: 54 of 90 wrong.
      s = sitForm(s, f.id, (_o, n) => n < 2, at("2027-01-12", `${String(8 + i).padStart(2, "0")}:00`), 30);
    });
    expect(action(s, "mock").text).toMatch(/^All 5 mock exams have been sat once, so no unseen form is left and this benchmark cannot change\./);
  });

  it("asks for the exam date when it has arrived with study days left", () => {
    const passed = { ...S, settings: { ...S.settings, examDate: "2027-01-12" } };
    expect(action(passed, "plan").text).toMatch(/^Your exam date has arrived with 55 study days not done\./);
    expect(action(passed, "plan").link).toEqual({ href: "/settings", label: "Change the exam date" });
  });

  it("offers only the cards due when recall is not failing", () => {
    // One review of a new card: nothing to recall yet, and the card comes due later.
    const later = new Date(NOW.getTime() + 20 * 86_400_000);
    const due = recommendedActions(S, later).find((a) => a.id === "recall")!;
    expect(due.text).toMatch(/^(Review the \d+ flashcards? due now\.|Flashcard recall is under 85%\.)/);
  });

  it("promises no result in any action", () => {
    for (const s of [EMPTY, S, SAT]) {
      for (const a of recommendedActions(s, NOW)) {
        expect(a.text).not.toMatch(/probab|chance|likely|will pass|guarantee|ready to pass/i);
        expect(a.link?.href.startsWith("/")).toBe(true);
      }
    }
    expect(BLUEPRINT.objectives).toHaveLength(27);
  });
});
