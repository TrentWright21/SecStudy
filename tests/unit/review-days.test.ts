import { describe, expect, it } from "vitest";
import { CURRICULUM, FLASHCARDS, FLASHCARD_BY_ID, LESSON_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { SOURCE_BY_ID } from "@/content/references/sources";
import { ORIENTATION_SOURCE_IDS } from "@/components/learning/orientation";
import {
  CONFIDENCE_REF,
  DIAGNOSTIC_RESULTS_REF,
  EXAM_DAY_REF,
  EXAM_REVIEW_REF,
  ORIENTATION_REF,
  READINESS_REF,
  SPECIAL_REFS,
  SPRINT_CARDS_REF,
} from "@/lib/scheduling/block-refs";
import { scoreExam, sittingToRemediate, weakestObjectives } from "@/lib/exams/results";
import { MIXED_UNSEEN_REF, WEAK_TOPICS_REF } from "@/lib/scheduling/review-sets";
import { answerExam, goToExamQuestion, introduceCards, openExam, recordAttempt, reviewCard, startExam, startSession, submitExam } from "@/lib/state/actions";
import {
  blockQuestions,
  calibration,
  diagnosticQuestionIds,
  diagnosticResult,
  remediationBasis,
  remediationDayOf,
  sittingPaces,
  sprintCardCounts,
  sprintCardIds,
} from "@/lib/state/derived";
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
  s = goToExamQuestion(s, openExam(s)!.pbqIds.length, start);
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

  it("rejects a learn block with nothing to teach, and closing or review blocks that name unknown content", () => {
    const noLesson = withDay(1, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "learn" ? { kind: x.kind, minutes: x.minutes, title: x.title } : x)) }));
    expect(noLesson).toContain('day 1: learn block "How Security+ V8 works: format, domains, PBQs, scoring" names no lesson and the day plans none');
    const otherLesson = withDay(4, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "learn" ? { ...x, ref: "les-1-1-controls" } : x)) }));
    expect(otherLesson).toContain("day 4: learn block names les-1-1-controls, which is not one of the day's lessons");
    const badReflect = withDay(60, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "reflect" ? { ...x, ref: "readiness" } : x)) }));
    expect(badReflect).toContain("day 60: reflect block names readiness, which is not a known content for that kind of block");
    const badReview = withDay(59, (d) => ({ ...d, blocks: d.blocks.map((x) => (x.kind === "review" ? { ...x, ref: "acronyms" } : x)) }));
    expect(badReview).toContain("day 59: review block names acronyms, which is not a known content for that kind of block");
    const noExam = withDay(52, (d) => ({ ...d, blocks: d.blocks.filter((x) => x.kind !== "exam") }));
    expect(noExam).toContain("day 52: the exam review block has no mock exam on the same day to review");
  });
});

describe("blocks that are built from the learner's own results", () => {
  const refOf = (n: number, kind: string, nth = 0) => day(n).blocks.filter((b) => b.kind === kind)[nth]?.ref;

  it("names the special content on each of them in the plan", () => {
    expect(refOf(1, "learn")).toBe(ORIENTATION_REF);
    expect(refOf(1, "reflect")).toBe(CONFIDENCE_REF);
    expect(refOf(2, "reflect")).toBe(DIAGNOSTIC_RESULTS_REF);
    expect([52, 55, 58].map((n) => refOf(n, "reflect"))).toEqual([EXAM_REVIEW_REF, EXAM_REVIEW_REF, EXAM_REVIEW_REF]);
    expect(refOf(59, "review")).toBe(SPRINT_CARDS_REF);
    expect(refOf(59, "reflect")).toBe(EXAM_DAY_REF);
    expect(refOf(60, "reflect")).toBe(READINESS_REF);
  });

  it("leaves no learn block without a lesson or the orientation, except Day 3's unwritten refresher", () => {
    const empty = CURRICULUM.flatMap((d) =>
      d.blocks
        .filter((b) => b.kind === "learn")
        .filter((b) => !SPECIAL_REFS.learn.includes(b.ref ?? "") && !LESSON_BY_ID.has(b.ref ?? d.lessonIds[0] ?? ""))
        .map(() => d.day),
    );
    expect(empty).toEqual([3]);
  });

  it("cites only verified sources in the orientation", () => {
    for (const id of ORIENTATION_SOURCE_IDS) expect(SOURCE_BY_ID.get(id)?.verified, id).toBe(true);
  });

  it("finds the remediation day that follows each scheduled mock exam", () => {
    expect(["mock-1", "mock-2", "mock-3", "mock-4"].map(remediationDayOf)).toEqual([53, 56, 59, undefined]);
  });
});

describe("confidence against results", () => {
  it("counts right answers at each confidence level and lists the ones marked high that were wrong", () => {
    let s = startSession(initialState(t0), 1, t0);
    const ids = diagnosticQuestionIds(1);
    const marks = ["high", "high", "medium", "low", null, "high"] as const;
    const right = [true, false, true, false, true, false];
    marks.forEach((confidence, i) => {
      const q = QUESTION_BY_ID.get(ids[i])!;
      const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
      s = recordAttempt(s, { questionId: q.id, selected: right[i] ? q.correct : [wrong], context: "diagnostic", ms: 1000, confidence }, at(1 + i)).state;
    });
    const c = calibration(s.attempts);
    expect(c.levels).toEqual([
      { level: "low", n: 1, correct: 0 },
      { level: "medium", n: 1, correct: 1 },
      { level: "high", n: 3, correct: 1 },
    ]);
    expect(c.unmarked).toBe(1);
    expect(c.sureButWrong.map((a) => a.questionId)).toEqual([ids[1], ids[5]]);
  });
});

describe("diagnostic result", () => {
  const answer = (s: AppState, id: string, right: boolean, when: Date, context: "diagnostic" | "quiz" = "diagnostic") => {
    const q = QUESTION_BY_ID.get(id)!;
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    return recordAttempt(s, { questionId: id, selected: right ? q.correct : [wrong], context, ms: 1000, confidence: null }, when).state;
  };

  it("is empty before the diagnostic and counts both halves once they are answered", () => {
    let s = initialState(t0);
    expect(diagnosticResult(s)).toMatchObject({ total: 50, answered: 0, correct: 0, lines: [] });
    const one = diagnosticQuestionIds(1);
    const two = diagnosticQuestionIds(2);
    one.forEach((id, i) => (s = answer(s, id, i % 5 === 0, at(i))));
    expect(diagnosticResult(s)).toMatchObject({ total: 50, answered: 25, correct: 5 });
    expect(diagnosticResult(s, 1)).toMatchObject({ total: 25, answered: 25, correct: 5 });
    expect(diagnosticResult(s, 2)).toMatchObject({ total: 25, answered: 0, correct: 0 });
    two.forEach((id, i) => (s = answer(s, id, true, at(100 + i))));
    const r = diagnosticResult(s);
    expect(r).toMatchObject({ total: 50, answered: 50, correct: 30 });
    expect(r.lines.map((a) => a.questionId)).toEqual([...one, ...two]);
    expect(r.byDomain.map((d) => d.domainId)).toEqual(["1", "2", "3", "4", "5"]);
    expect(r.byDomain.reduce((n, d) => n + d.total, 0)).toBe(50);
    expect(r.byDomain.reduce((n, d) => n + d.correct, 0)).toBe(30);
    expect(r.byObjective).toHaveLength(27);
    expect(r.byObjective.reduce((n, o) => n + o.answered, 0)).toBe(50);
  });

  it("uses the latest diagnostic answer to a question and ignores answers given outside the diagnostic", () => {
    const id = diagnosticQuestionIds(1)[0];
    let s = answer(initialState(t0), id, false, at(1));
    s = answer(s, id, true, at(2));
    s = answer(s, id, false, at(3), "quiz");
    const r = diagnosticResult(s);
    expect(r.answered).toBe(1);
    expect(r.correct).toBe(1);
  });
});

describe("acronym, port and formula sprint", () => {
  const kinds = new Set(["acronym", "port", "formula"]);
  const sprintCards = FLASHCARDS.filter((f) => kinds.has(f.kind));

  it("serves nothing when none of those cards is in the deck, and says how many exist", () => {
    const s = initialState(t0);
    expect(sprintCardIds(s, t0)).toEqual([]);
    expect(sprintCardCounts(s)).toEqual({ written: sprintCards.length, inDeck: 0 });
    expect(sprintCards.length).toBeGreaterThan(40);
  });

  it("serves only those kinds of card from the deck, at most forty", () => {
    const s = introduceCards(initialState(t0), FLASHCARDS.map((f) => f.id), t0);
    const ids = sprintCardIds(s, at(60));
    expect(ids).toHaveLength(40);
    for (const id of ids) expect(kinds.has(FLASHCARD_BY_ID.get(id)!.kind), id).toBe(true);
    expect(sprintCardCounts(s).inDeck).toBe(sprintCards.length);
  });

  it("puts due cards first, then the cards remembered least well", () => {
    const [a, b, c] = sprintCards.map((f) => f.id);
    let s = introduceCards(initialState(t0), [a, b, c], t0);
    // a is recalled easily (not due again for days), b is recalled with effort, c is never reviewed and so is due.
    s = reviewCard(s, a, "easy", at(1));
    s = reviewCard(s, a, "easy", at(2 * 24 * 60));
    s = reviewCard(s, b, "good", at(1));
    s = reviewCard(s, b, "hard", at(2 * 24 * 60));
    const now = at(2 * 24 * 60 + 5);
    expect(new Date(s.srs[a].due).getTime()).toBeGreaterThan(now.getTime());
    expect(new Date(s.srs[b].due).getTime()).toBeGreaterThan(now.getTime());
    expect(s.srs[b].stability).toBeLessThan(s.srs[a].stability);
    expect(sprintCardIds(s, now)).toEqual([c, b, a]);
  });
});

describe("pacing record for the exam-day checklist", () => {
  it("lists each submitted sitting with its score and time, oldest first", () => {
    let s = sit(initialState(t0), "mock-1", missOnMock1, at(0), 84);
    s = sit(s, "mock-2", () => false, at(24 * 60), 71);
    s = startExam(s, { formId: "mock-3", mode: "realistic" }, at(48 * 60)); // open, not submitted
    const paces = sittingPaces(s);
    expect(paces.map((p) => [p.formId, p.title, p.correct, p.total, Math.round(p.usedMs / 60_000), Math.round(p.limitMs / 60_000), p.expired])).toEqual([
      ["mock-1", "Mock exam 1", 79, 90, 84, 90, false],
      ["mock-2", "Mock exam 2", 90, 90, 71, 90, false],
    ]);
    // The seeded sittings never opened a performance-based question, and only the first question was on screen.
    expect(paces[0].pbqMs).toBe(0);
    expect(paces[0].notReached).toBe(0);
  });
});
