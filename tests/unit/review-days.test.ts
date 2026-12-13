import { describe, expect, it } from "vitest";
import { CURRICULUM, QUESTION_BY_ID } from "@/lib/content";
import { scoreExam, sittingToRemediate, weakestObjectives } from "@/lib/exams/results";
import { MIXED_UNSEEN_REF, WEAK_TOPICS_REF } from "@/lib/scheduling/review-sets";
import { answerExam, openExam, recordAttempt, startExam, startSession, submitExam } from "@/lib/state/actions";
import { blockQuestions, diagnosticQuestionIds, remediationBasis } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import type { AppState } from "@/lib/state/types";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent } from "@/lib/validation/validate";

const t0 = new Date("2027-02-20T14:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const day = (n: number) => CURRICULUM.find((d) => d.day === n)!;
const blockOf = (n: number, kind: string) => day(n).blocks.findIndex((b) => b.kind === kind);

/** Sit a form and submit it. `miss(objectiveId, nth)` says whether the nth question of an objective (from 0, in served order) is answered wrong. */
function sit(s: AppState, formId: string, miss: (objectiveId: string, nth: number) => boolean, start: Date, minutes = 80): AppState {
  s = startExam(s, { formId, mode: "realistic" }, start);
  const seen = new Map<string, number>();
  for (const id of openExam(s)!.questionIds) {
    const q = QUESTION_BY_ID.get(id)!;
    const nth = seen.get(q.objectiveId) ?? 0;
    seen.set(q.objectiveId, nth + 1);
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    s = answerExam(s, id, miss(q.objectiveId, nth) ? [wrong] : q.correct, start);
  }
  return submitExam(s, new Date(start.getTime() + minutes * 60_000));
}

/** Mock exam 1 has 7 questions on 2.5, 5 on 4.1 and 4 on 3.2 (see the per-objective split in the mock exam notes). */
const missOnMock1 = (o: string, nth: number) => (o === "2.5" && nth < 5) || (o === "4.1" && nth < 3) || (o === "3.2" && nth < 2) || (o === "1.3" && nth < 1);

describe("which sitting a remediation day works from", () => {
  it("is the latest submitted sitting of the named form, else the latest sitting of any form", () => {
    let s = initialState(t0);
    expect(sittingToRemediate(s.exams, "mock-1")).toBeUndefined();
    s = sit(s, "mock-1", () => false, at(0));
    s = sit(s, "mock-2", () => false, at(200));
    s = sit(s, "mock-1", () => true, at(400));
    const [first, second, retake] = s.exams;
    expect(sittingToRemediate(s.exams, "mock-1")).toBe(retake);
    expect(sittingToRemediate(s.exams, "mock-2")).toBe(second);
    expect(sittingToRemediate(s.exams, "mock-3")).toBe(retake);
    expect(sittingToRemediate(s.exams)).toBe(retake);
    expect(first.formId).toBe("mock-1");
  });

  it("ignores a sitting that has not been submitted", () => {
    const s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic" }, t0);
    expect(sittingToRemediate(s.exams, "mock-1")).toBeUndefined();
  });
});

describe("Day 53: remediation from mock exam 1", () => {
  const sat = sit(initialState(t0), "mock-1", missOnMock1, at(0));
  const inSession = startSession(sat, 53, at(24 * 60));
  const now = at(24 * 60 + 1);

  it("drills the three objectives the exam's results list as weakest", () => {
    const weak = weakestObjectives(scoreExam(sat.exams[0], QUESTION_BY_ID), 3);
    expect(weak.map((w) => [w.objectiveId, w.missed, w.total])).toEqual([["2.5", 5, 7], ["4.1", 3, 5], ["3.2", 2, 4]]);
    const basis = remediationBasis(inSession, "mock-1", at(24 * 60).toISOString(), now);
    expect(basis.sitting?.formId).toBe("mock-1");
    expect(basis.fallback).toBeNull();
    expect(basis.targets).toEqual([
      { objectiveId: "2.5", reason: "Missed 5 of 7 on the exam." },
      { objectiveId: "4.1", reason: "Missed 3 of 5 on the exam." },
      { objectiveId: "3.2", reason: "Missed 2 of 4 on the exam." },
    ]);
  });

  it("serves sixteen practice questions on them in the 40-minute block, none from a mock exam", () => {
    const served = blockQuestions(inSession, day(53), blockOf(53, "remediation"), now)!;
    expect(served.kind).toBe("exam-drill");
    expect(served.questionIds).toHaveLength(16);
    const objectives = served.questionIds.map((id) => QUESTION_BY_ID.get(id)!.objectiveId);
    expect(objectives.filter((o) => o === "2.5")).toHaveLength(6);
    expect(objectives.filter((o) => o === "4.1")).toHaveLength(5);
    expect(objectives.filter((o) => o === "3.2")).toHaveLength(5);
    for (const id of served.questionIds) expect(["practice", "lesson-check"]).toContain(QUESTION_BY_ID.get(id)!.pool);
  });

  it("follows with a twelve-question quiz on the same objectives that does not repeat the drill", () => {
    const drillIds = blockQuestions(inSession, day(53), blockOf(53, "remediation"), now)!.questionIds;
    let s = inSession;
    drillIds.forEach((id, i) => {
      const q = QUESTION_BY_ID.get(id)!;
      const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
      s = recordAttempt(s, { questionId: id, selected: i % 2 ? q.correct : [wrong], context: "session", ms: 1000, confidence: null }, at(24 * 60 + 2 + i)).state;
    });
    const quiz = blockQuestions(s, day(53), blockOf(53, "check"), at(24 * 60 + 40))!;
    expect(day(53).blocks[blockOf(53, "check")].ref).toBe(WEAK_TOPICS_REF);
    expect(quiz.kind).toBe("weak-topics");
    expect(quiz.questionIds).toHaveLength(12);
    expect(quiz.questionIds.filter((id) => drillIds.includes(id))).toEqual([]);
    expect(new Set(quiz.questionIds.map((id) => QUESTION_BY_ID.get(id)!.objectiveId))).toEqual(new Set(["2.5", "4.1", "3.2"]));
  });
});

describe("remediation days when the named exam cannot be used", () => {
  it("uses the latest sitting of another form and says which form the day names", () => {
    const sat = sit(initialState(t0), "mock-1", missOnMock1, at(0));
    const basis = remediationBasis(sat, "mock-2", at(1).toISOString(), at(2));
    expect(basis.namedFormId).toBe("mock-2");
    expect(basis.sitting?.formId).toBe("mock-1");
    expect(basis.targets.map((t) => t.objectiveId)).toEqual(["2.5", "4.1", "3.2"]);
  });

  it("falls back on mastery scores when no mock exam has been submitted", () => {
    const s = startSession(initialState(t0), 56, t0);
    const basis = remediationBasis(s, "mock-2", t0.toISOString(), at(1));
    expect(basis.sitting).toBeNull();
    expect(basis.fallback).toBe("not-sat");
    expect(basis.targets).toHaveLength(3);
    const served = blockQuestions(s, day(56), blockOf(56, "remediation"), at(1))!;
    expect(served.questionIds).toHaveLength(14); // 35-minute block
  });

  it("falls back on mastery scores when the sitting had no missed question", () => {
    const sat = sit(initialState(t0), "mock-3", () => false, at(0));
    const basis = remediationBasis(sat, "mock-3", at(100).toISOString(), at(101));
    expect(basis.sitting).toBeNull();
    expect(basis.fallback).toBe("no-misses");
    expect(basis.targets).toHaveLength(3);
  });

  it("keeps the same objectives through the session: answers given in it do not move the mastery fallback", () => {
    let s = startSession(initialState(t0), 53, t0);
    const before = remediationBasis(s, "mock-1", t0.toISOString(), at(1)).targets.map((t) => t.objectiveId);
    const drillIds = blockQuestions(s, day(53), blockOf(53, "remediation"), at(1))!.questionIds;
    drillIds.forEach((id, i) => {
      s = recordAttempt(s, { questionId: id, selected: QUESTION_BY_ID.get(id)!.correct, context: "session", ms: 1000, confidence: null }, at(2 + i)).state;
    });
    expect(remediationBasis(s, "mock-1", t0.toISOString(), at(30)).targets.map((t) => t.objectiveId)).toEqual(before);
  });
});

describe("what each study-day block serves", () => {
  it("names the source exam on the three remediation days and the quiz type on Days 53 and 60", () => {
    expect([53, 56, 59].map((n) => day(n).blocks[blockOf(n, "remediation")].ref)).toEqual(["mock-1", "mock-2", "mock-3"]);
    expect(day(60).blocks[blockOf(60, "check")].ref).toBe(MIXED_UNSEEN_REF);
  });

  it("gives every remediation, quiz and diagnostic block questions to serve, for a learner with no history", () => {
    const empty: string[] = [];
    for (const d of CURRICULUM) {
      const s = startSession(initialState(t0), d.day, t0);
      d.blocks.forEach((b, i) => {
        const served = blockQuestions(s, d, i, at(1));
        if (b.kind === "remediation" || b.kind === "check" || b.kind === "diagnostic") {
          if (!served || served.questionIds.length === 0) empty.push(`day ${d.day} ${b.kind}`);
        } else expect(served).toBeNull();
      });
    }
    // Day 3's knowledge check belongs to the networking refresher, which has no lesson yet (see PROJECT_STATUS).
    expect(empty).toEqual(["day 3 check"]);
  });

  it("serves a 20-question mixed quiz on Day 60 and the two halves of the diagnostic on Days 1 and 2", () => {
    const s = startSession(initialState(t0), 60, t0);
    const quiz = blockQuestions(s, day(60), blockOf(60, "check"), at(1))!;
    expect(quiz.kind).toBe("mixed-unseen");
    expect(quiz.questionIds).toHaveLength(20);
    const one = diagnosticQuestionIds(1);
    const two = diagnosticQuestionIds(2);
    expect(one).toHaveLength(25);
    expect(two).toHaveLength(25);
    expect(one.filter((id) => two.includes(id))).toEqual([]);
    expect(blockQuestions(s, day(1), blockOf(1, "diagnostic"), at(1))!.questionIds).toEqual(one);
    expect(blockQuestions(s, day(2), blockOf(2, "diagnostic"), at(1))!.questionIds).toEqual(two);
  });
});

describe("validation of review blocks", () => {
  const b = currentBundle();
  const withDay = (n: number, change: (d: (typeof b.curriculum)[number]) => (typeof b.curriculum)[number]) =>
    validateContent({ ...b, curriculum: b.curriculum.map((d) => (d.day === n ? change(d) : d)) }).errors;

  it("rejects a remediation block that names no mock exam on a day with no objectives to review", () => {
    const errors = withDay(53, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "remediation" ? { kind: x.kind, minutes: x.minutes, title: x.title } : x)) }));
    expect(errors).toContain('day 53: remediation block "Targeted remediation on mock exam 1 misses" names no mock exam and the day lists no objectives to review');
  });

  it("rejects a remediation block that names a mock exam that does not exist", () => {
    const errors = withDay(56, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "remediation" ? { ...x, ref: "mock-9" } : x)) }));
    expect(errors).toContain("day 56: remediation block names unknown mock exam mock-9");
  });

  it("rejects a quiz that names no lesson on a day with no objectives, and a weak-topic quiz with no drill to follow", () => {
    const noRef = withDay(60, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "check" ? { kind: x.kind, minutes: x.minutes, title: x.title } : x)) }));
    expect(noRef).toContain('day 60: quiz block "Short mixed quiz, unseen questions" names no lesson and the day lists no objectives to review');
    const noDrill = withDay(53, (d) => ({ ...d, blocks: d.blocks.filter((x) => x.kind !== "remediation") }));
    expect(noDrill).toContain("day 53: weak-topic quiz has no remediation block on the same day to follow");
  });
});
