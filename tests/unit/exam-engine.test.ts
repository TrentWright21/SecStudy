import { describe, expect, it } from "vitest";
import type { ExamForm, Question } from "@/lib/content/schemas";
import { allocate, formStatus, serveOrder, type ExamSpec } from "@/lib/exams/blueprint";
import {
  answer,
  canAnswer,
  checkpoint,
  examElapsedMs,
  examRemainingMs,
  goTo,
  isPaused,
  isTimeUp,
  newAttempt,
  pause,
  reopen,
  resume,
  submit,
  toggleFlag,
} from "@/lib/exams/attempt";
import { mockBenchmark, pacing, pct, scoreExam, weakestObjectives, type SittingSummary } from "@/lib/exams/results";

const t0 = new Date("2027-02-01T14:00:00Z");
const at = (min: number, sec = 0) => new Date(t0.getTime() + min * 60_000 + sec * 1000);
const MIN = 60_000;

const WEIGHTS = [
  { id: "1", weight: 16 },
  { id: "2", weight: 24 },
  { id: "3", weight: 19 },
  { id: "4", weight: 27 },
  { id: "5", weight: 14 },
];
const SPEC: ExamSpec = { questions: 90, minutes: 90, domains: WEIGHTS };

function question(id: string, objectiveId: string, over: Partial<Question> = {}): Question {
  return {
    id,
    examVersion: "SY0-801",
    domain: objectiveId.split(".")[0] as Question["domain"],
    objectiveId,
    subtopicId: `${objectiveId}.a`,
    topic: "Test topic",
    difficulty: "exam",
    type: "single",
    pool: "mock",
    stem: "A test question stem that is long enough to be valid.",
    choices: ["a", "b", "c", "d"].map((c) => ({ id: c, text: `Choice ${c}`, rationale: "A rationale long enough to pass." })),
    correct: ["a"],
    explanation: "An explanation that is long enough to pass validation.",
    lessonId: "les-test",
    sourceIds: ["src"],
    status: "authored",
    ...over,
  };
}

/** A full 90-question form on the 14/22/17/24/13 blueprint. */
function fullForm(): { form: ExamForm; byId: Map<string, Question> } {
  const counts: [string, number][] = [["1.1", 14], ["2.1", 22], ["3.1", 17], ["4.1", 24], ["5.1", 13]];
  const qs = counts.flatMap(([o, n]) => Array.from({ length: n }, (_, i) => question(`q-${o.replace(".", "-")}-${String(101 + i)}`, o)));
  return { form: { id: "mock-1", title: "Mock exam 1", questionIds: qs.map((q) => q.id) }, byId: new Map(qs.map((q) => [q.id, q])) };
}

describe("exam blueprint", () => {
  it("allocates 90 questions by the official domain weights", () => {
    const seats = allocate(90, WEIGHTS);
    expect([...seats.values()]).toEqual([14, 22, 17, 24, 13]);
    expect([...seats.values()].reduce((a, b) => a + b, 0)).toBe(90);
  });

  it("always hands out exactly the total, whatever the size", () => {
    for (const n of [0, 1, 7, 45, 60, 89, 90, 91, 200]) {
      const seats = [...allocate(n, WEIGHTS).values()];
      expect(seats.reduce((a, b) => a + b, 0), `total ${n}`).toBe(n);
      expect(Math.min(...seats)).toBeGreaterThanOrEqual(0);
    }
    expect([...allocate(100, WEIGHTS).values()]).toEqual([16, 24, 19, 27, 14]);
  });

  it("breaks a remainder tie in favour of the heavier domain", () => {
    // 5 seats, weights 3:3:2 -> quotas 1.875, 1.875, 1.25. The two tied remainders both win a seat.
    expect([...allocate(5, [{ id: "a", weight: 3 }, { id: "b", weight: 3 }, { id: "c", weight: 2 }]).values()]).toEqual([2, 2, 1]);
    // 1 seat, equal remainders, unequal weights impossible; equal weights fall back to id order.
    expect([...allocate(1, [{ id: "b", weight: 1 }, { id: "a", weight: 1 }]).entries()]).toEqual([["b", 0], ["a", 1]]);
  });

  it("rejects bad input", () => {
    expect(() => allocate(-1, WEIGHTS)).toThrow(RangeError);
    expect(() => allocate(1.5, WEIGHTS)).toThrow(RangeError);
    expect(() => allocate(10, [])).toThrow(RangeError);
    expect(() => allocate(10, [{ id: "a", weight: 0 }])).toThrow(RangeError);
  });

  it("a form is ready only when it matches the blueprint exactly", () => {
    const { form, byId } = fullForm();
    const st = formStatus(form, byId, SPEC);
    expect(st).toMatchObject({ ready: true, have: 90, need: 90, problems: [] });
    expect(st.byDomain.map((d) => [d.have, d.need])).toEqual([[14, 14], [22, 22], [17, 17], [24, 24], [13, 13]]);

    const short = formStatus({ ...form, questionIds: form.questionIds.slice(1) }, byId, SPEC);
    expect(short).toMatchObject({ ready: false, have: 89, problems: [] });
    expect(short.byDomain[0]).toEqual({ domainId: "1", have: 13, need: 14 });

    expect(formStatus({ ...form, questionIds: [] }, byId, SPEC)).toMatchObject({ ready: false, have: 0, problems: [] });
  });

  it("reports questions that are missing, repeated, not reserved, or over the domain quota", () => {
    const { form, byId } = fullForm();
    const practice = question("q-1-1-001", "1.1", { pool: "practice" });
    byId.set(practice.id, practice);
    const extra = question("q-1-1-199", "1.1");
    byId.set(extra.id, extra);
    const st = formStatus({ ...form, questionIds: [...form.questionIds, form.questionIds[0], "q-9-9-999", practice.id, extra.id] }, byId, SPEC);
    expect(st.ready).toBe(false);
    expect(st.problems).toEqual([
      `${form.questionIds[0]} is listed twice`,
      "q-9-9-999 does not exist",
      "q-1-1-001 is not in the reserved mock pool",
      "domain 1 has 15 questions, more than the 14 the blueprint allows",
    ]);
  });

  it("serves a stable, seed-dependent order that keeps every question", () => {
    const { form } = fullForm();
    const a = serveOrder(form.questionIds, "attempt-a");
    expect(serveOrder(form.questionIds, "attempt-a")).toEqual(a);
    expect(serveOrder(form.questionIds, "attempt-b")).not.toEqual(a);
    expect(a).not.toEqual(form.questionIds);
    expect([...a].sort()).toEqual([...form.questionIds].sort());
    // Domains are mixed: the first 14 served are not all from domain 1.
    expect(new Set(a.slice(0, 14).map((id) => id[2])).size).toBeGreaterThan(1);
  });
});

const IDS = ["q-1-1-101", "q-2-1-101", "q-3-1-101", "q-4-1-101"];
const start = (mode: "realistic" | "split" = "realistic") => newAttempt({ id: "x", formId: "mock-1", mode, questionIds: IDS, limitMs: 90 * MIN }, t0);

describe("exam attempt timing", () => {
  it("a realistic exam runs on the wall clock and cannot be paused", () => {
    const a = start();
    expect(examElapsedMs(a, at(30))).toBe(30 * MIN);
    expect(examRemainingMs(a, at(30))).toBe(60 * MIN);
    expect(pause(a, at(30))).toBe(a);
    expect(checkpoint(a, at(30))).toBe(a);
    expect(reopen(a, at(30))).toBe(a);
    expect(isPaused(a)).toBe(false);
  });

  it("elapsed time is capped at the limit and the exam is then time-up", () => {
    const a = start();
    expect(isTimeUp(a, at(89, 59))).toBe(false);
    expect(isTimeUp(a, at(90))).toBe(true);
    expect(examElapsedMs(a, at(500))).toBe(90 * MIN);
    expect(examRemainingMs(a, at(500))).toBe(0);
    expect(canAnswer(a, at(90))).toBe(false);
    expect(answer(a, IDS[0], ["a"], at(90))).toBe(a);
  });

  it("a split exam counts only time between resume and pause", () => {
    let a = start("split");
    a = pause(a, at(40));
    expect(isPaused(a)).toBe(true);
    expect(examElapsedMs(a, at(24 * 60))).toBe(40 * MIN);
    expect(canAnswer(a, at(50))).toBe(false);
    expect(answer(a, IDS[0], ["a"], at(50))).toBe(a);
    expect(goTo(a, 1, at(50))).toBe(a);
    a = resume(a, at(24 * 60));
    expect(isPaused(a)).toBe(false);
    expect(examElapsedMs(a, at(24 * 60 + 20))).toBe(60 * MIN);
    expect(isTimeUp(a, at(24 * 60 + 50))).toBe(true);
    expect(resume(a, at(24 * 60 + 5))).toBe(a);
  });

  it("a checkpoint banks time without stopping the clock; reopening drops only the unbanked gap", () => {
    let a = start("split");
    a = checkpoint(a, at(10));
    expect(a.activeMs).toBe(10 * MIN);
    expect(examElapsedMs(a, at(12))).toBe(12 * MIN);
    // The page closed at some point after the checkpoint and came back 3 hours later.
    a = reopen(a, at(190));
    expect(examElapsedMs(a, at(190))).toBe(10 * MIN);
    expect(examElapsedMs(a, at(195))).toBe(15 * MIN);
  });

  it("submitting in time records the time used; submitting late records expiry at the deadline", () => {
    const early = submit(start(), at(61, 30));
    expect(early).toMatchObject({ expired: false, activeMs: 61.5 * MIN, runningSince: null, shownAt: null, submittedAt: at(61, 30).toISOString() });
    const late = submit(start(), at(300));
    expect(late).toMatchObject({ expired: true, activeMs: 90 * MIN, submittedAt: at(90).toISOString() });
    expect(submit(late, at(301))).toBe(late);

    let split = pause(start("split"), at(30));
    split = resume(split, at(100));
    const lateSplit = submit(split, at(500));
    expect(lateSplit).toMatchObject({ expired: true, activeMs: 90 * MIN, submittedAt: at(160).toISOString() });
    const paused = submit(pause(start("split"), at(30)), at(45));
    expect(paused).toMatchObject({ expired: false, activeMs: 30 * MIN, submittedAt: at(45).toISOString() });
  });
});

describe("exam attempt answers, flags and navigation", () => {
  it("saves, changes and clears answers, ignoring unknown questions", () => {
    let a = start();
    a = answer(a, IDS[0], ["b"], at(1));
    a = answer(a, IDS[0], ["c", "c"], at(2));
    expect(a.answers).toEqual({ [IDS[0]]: ["c"] });
    a = answer(a, IDS[0], [], at(3));
    expect(a.answers).toEqual({});
    expect(answer(a, "q-9-9-999", ["a"], at(3))).toBe(a);
  });

  it("flags and unflags", () => {
    let a = toggleFlag(start(), IDS[2]);
    expect(a.flagged).toEqual([IDS[2]]);
    a = toggleFlag(a, IDS[2]);
    expect(a.flagged).toEqual([]);
    expect(toggleFlag(a, "nope")).toBe(a);
  });

  it("tracks the time each question was on screen", () => {
    let a = start();
    a = goTo(a, 1, at(2));
    a = goTo(a, 3, at(2, 30));
    a = goTo(a, 0, at(6));
    a = submit(a, at(7));
    expect(a.timeMs).toEqual({ [IDS[0]]: 3 * MIN, [IDS[1]]: 30_000, [IDS[3]]: 3.5 * MIN });
    expect(Object.values(a.timeMs).reduce((x, y) => x + y, 0)).toBe(a.activeMs);
  });

  it("does not count paused time or time after the deadline toward a question", () => {
    let a = start("split");
    a = pause(a, at(5));
    a = resume(a, at(60));
    a = goTo(a, 1, at(61));
    expect(a.timeMs[IDS[0]]).toBe(6 * MIN);
    const late = submit(start(), at(400));
    expect(late.timeMs[IDS[0]]).toBe(90 * MIN);
  });

  it("ignores out-of-range navigation and any change after submission", () => {
    const a = start();
    expect(goTo(a, -1, at(1))).toBe(a);
    expect(goTo(a, 4, at(1))).toBe(a);
    expect(goTo(a, 0, at(1))).toBe(a);
    expect(goTo(a, 1.5, at(1))).toBe(a);
    const done = submit(a, at(5));
    expect(answer(done, IDS[0], ["a"], at(6))).toBe(done);
    expect(toggleFlag(done, IDS[0])).toBe(done);
    expect(goTo(done, 1, at(6))).toBe(done);
    expect(pause(done, at(6))).toBe(done);
    expect(resume(done, at(6))).toBe(done);
  });

  it("needs at least one question", () => {
    expect(() => newAttempt({ id: "x", formId: "mock-1", mode: "realistic", questionIds: [], limitMs: MIN }, t0)).toThrow(RangeError);
  });
});

describe("exam results", () => {
  const qs = [
    question("q-1-1-101", "1.1"),
    question("q-1-2-101", "1.2"),
    question("q-2-1-101", "2.1", { type: "multiple", correct: ["a", "b"] }),
    question("q-2-1-102", "2.1"),
    question("q-4-1-101", "4.1"),
    question("q-4-1-102", "4.1"),
  ];
  const byId = new Map(qs.map((q) => [q.id, q]));
  const sat = () => {
    let a = newAttempt({ id: "x", formId: "mock-1", mode: "realistic", questionIds: qs.map((q) => q.id), limitMs: 6 * MIN }, t0);
    a = answer(a, "q-1-1-101", ["a"], at(0)); // correct
    a = answer(a, "q-1-2-101", ["b"], at(0)); // wrong
    a = answer(a, "q-2-1-101", ["a"], at(0)); // half credit
    a = answer(a, "q-2-1-102", ["a"], at(0)); // correct
    a = answer(a, "q-4-1-101", ["c"], at(0)); // wrong; q-4-1-102 left unanswered
    a = toggleFlag(a, "q-2-1-101");
    a = goTo(a, 1, at(3));
    return submit(a, at(4));
  };

  it("reports raw counts, with and without partial credit", () => {
    const r = scoreExam(sat(), byId);
    expect(r.overall).toEqual({ total: 6, answered: 5, correct: 2, credit: 2.5 });
    expect(pct(r.overall.correct, r.overall.total)).toBe(33);
    expect(pct(r.overall.credit, r.overall.total)).toBe(42);
    expect(r.flagged).toBe(1);
    expect(r.timeUsedMs).toBe(4 * MIN);
    expect(r.expired).toBe(false);
    expect(r.lines.map((l) => l.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(r.lines[5]).toMatchObject({ answered: false, correct: false, score: 0, selected: [] });
  });

  it("breaks the result down by domain and by objective", () => {
    const r = scoreExam(sat(), byId);
    expect(r.byDomain).toEqual([
      { domainId: "1", total: 2, answered: 2, correct: 1, credit: 1 },
      { domainId: "2", total: 2, answered: 2, correct: 1, credit: 1.5 },
      { domainId: "4", total: 2, answered: 1, correct: 0, credit: 0 },
    ]);
    expect(r.byObjective.map((o) => [o.objectiveId, o.correct, o.total])).toEqual([["1.1", 1, 1], ["1.2", 0, 1], ["2.1", 1, 2], ["4.1", 0, 2]]);
    expect(r.byDomain.reduce((s, d) => s + d.total, 0)).toBe(r.overall.total);
    expect(r.byObjective.reduce((s, o) => s + o.correct, 0)).toBe(r.overall.correct);
  });

  it("an unanswered exam scores zero and a perfect one scores 100", () => {
    const blank = scoreExam(submit(newAttempt({ id: "x", formId: "m", mode: "realistic", questionIds: qs.map((q) => q.id), limitMs: MIN }, t0), at(0, 5)), byId);
    expect(blank.overall).toEqual({ total: 6, answered: 0, correct: 0, credit: 0 });
    let a = newAttempt({ id: "x", formId: "m", mode: "realistic", questionIds: qs.map((q) => q.id), limitMs: MIN }, t0);
    for (const q of qs) a = answer(a, q.id, q.correct, t0);
    const perfect = scoreExam(submit(a, at(0, 30)), byId);
    expect(perfect.overall).toEqual({ total: 6, answered: 6, correct: 6, credit: 6 });
    expect(pct(perfect.overall.correct, perfect.overall.total)).toBe(100);
    expect(weakestObjectives(perfect)).toEqual([]);
  });

  it("leaves out a question that no longer exists", () => {
    const partial = new Map(byId);
    partial.delete("q-4-1-102");
    expect(scoreExam(sat(), partial).overall.total).toBe(5);
  });

  it("pct is null when there is nothing to divide by", () => {
    expect(pct(0, 0)).toBeNull();
    expect(pct(1, 3)).toBe(33);
    expect(pct(2, 3)).toBe(67);
  });

  it("orders weak objectives by lowest share correct, then most misses, then number", () => {
    const weak = weakestObjectives(scoreExam(sat(), byId));
    expect(weak).toEqual([
      { objectiveId: "4.1", missed: 2, total: 2, pctCorrect: 0 },
      { objectiveId: "1.2", missed: 1, total: 1, pctCorrect: 0 },
      { objectiveId: "2.1", missed: 1, total: 2, pctCorrect: 50 },
    ]);
    expect(weakestObjectives(scoreExam(sat(), byId), 1)).toHaveLength(1);
  });

  it("reports pacing against an even time budget", () => {
    const p = pacing(scoreExam(sat(), byId));
    expect(p.budgetMs).toBe(MIN);
    expect(p.averageMs).toBe(2 * MIN); // question 1 for 3 minutes, question 2 for 1 minute
    expect(p.slow.map((l) => l.questionId)).toEqual(["q-1-1-101"]);
    // Questions 3 to 6 were never opened; three of them carry answers set directly in this test, one does not.
    expect(p.notReached).toBe(1);
  });
});

describe("mock exam readiness benchmark", () => {
  const sitting = (formId: string, day: number, pctCorrect: number, over: Partial<SittingSummary> = {}): SittingSummary => ({
    attemptId: `${formId}-${day}`,
    formId,
    submittedAt: `2027-02-${String(day).padStart(2, "0")}T12:00:00.000Z`,
    total: 90,
    correct: Math.round((90 * pctCorrect) / 100),
    pctCorrect,
    firstSitting: true,
    ...over,
  });

  it("has no data until two full first sittings exist", () => {
    expect(mockBenchmark([], 90).verdict).toBe("no-data");
    expect(mockBenchmark([sitting("mock-1", 1, 95)], 90).verdict).toBe("no-data");
  });

  it("is met when two of the three most recent first sittings reach 85%", () => {
    const b = mockBenchmark([sitting("mock-1", 1, 70), sitting("mock-2", 4, 86), sitting("mock-3", 7, 85)], 90);
    expect(b).toMatchObject({ verdict: "met", reached: 2, threshold: 85, needed: 2 });
    expect(b.recent.map((s) => s.formId)).toEqual(["mock-3", "mock-2", "mock-1"]);
    expect(mockBenchmark([sitting("mock-1", 1, 84), sitting("mock-2", 4, 86)], 90).verdict).toBe("not-met");
  });

  it("looks only at the three most recent sittings", () => {
    const old = [sitting("mock-1", 1, 90), sitting("mock-2", 2, 90)];
    const recent = [sitting("mock-3", 5, 60), sitting("mock-4", 6, 70), sitting("mock-5", 7, 80)];
    expect(mockBenchmark([...old, ...recent], 90).verdict).toBe("not-met");
  });

  it("ignores retakes and exams that were not full length", () => {
    const b = mockBenchmark(
      [sitting("mock-1", 1, 60), sitting("mock-1", 2, 100, { firstSitting: false }), sitting("mock-2", 3, 100, { total: 45, correct: 45 })],
      90,
    );
    expect(b.verdict).toBe("no-data");
    expect(b.recent).toHaveLength(1);
  });
});
