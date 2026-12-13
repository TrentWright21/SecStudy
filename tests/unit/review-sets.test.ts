import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/content";
import {
  cumulativeQuizIds,
  cumulativeScope,
  drill,
  examTargets,
  masteryTargets,
  mixedUnseenQuiz,
  quotas,
  remediationCount,
  remediationPlan,
  weakTopicQuizIds,
} from "@/lib/scheduling/review-sets";
import type { MasteryResult } from "@/lib/mastery/mastery";
import type { QuestionAttempt } from "@/lib/state/types";

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));

function attempt(questionId: string, correct: boolean, at: string): QuestionAttempt {
  const q = byId.get(questionId)!;
  return {
    id: `${questionId}-${at}`,
    questionId,
    objectiveId: q.objectiveId,
    selected: [],
    correct,
    score: correct ? 1 : 0,
    difficulty: q.difficulty,
    firstAttempt: true,
    confidence: null,
    context: "session",
    at,
    ms: 1000,
  };
}

function mastery(objectiveId: string, score: number | null): MasteryResult {
  return { objectiveId, level: "learning", score, confidence: 0.5, distinctQuestions: 0, accuracy: null, retention: null, lastCorrectAt: null, reasons: [], slipping: [] };
}

describe("cumulative quiz selection", () => {
  it("spreads questions evenly across objectives from the review pools only", () => {
    const ids = cumulativeQuizIds(QUESTIONS, [], ["1.1", "1.2", "1.3"], 12);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    const counts = { "1.1": 0, "1.2": 0, "1.3": 0 } as Record<string, number>;
    for (const id of ids) {
      const q = byId.get(id)!;
      expect(["practice", "lesson-check"]).toContain(q.pool);
      counts[q.objectiveId] += 1;
    }
    expect(counts).toEqual({ "1.1": 4, "1.2": 4, "1.3": 4 });
    // interleaved: first three come from three different objectives
    expect(new Set(ids.slice(0, 3).map((id) => byId.get(id)!.objectiveId)).size).toBe(3);
  });

  it("puts previously missed questions first and recently correct ones last", () => {
    const pool = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && q.objectiveId === "1.2").map((q) => q.id).sort();
    const missed = pool[pool.length - 1];
    const correct = pool[0];
    const ids = cumulativeQuizIds(QUESTIONS, [attempt(missed, false, "2026-12-01T00:00:00.000Z"), attempt(correct, true, "2026-12-01T00:00:00.000Z")], ["1.2"], pool.length);
    expect(ids[0]).toBe(missed);
    expect(ids[ids.length - 1]).toBe(correct);
  });

  it("gives an empty objective's share to the others", () => {
    const ids = cumulativeQuizIds(QUESTIONS, [], ["1.1", "9.9"], 6);
    expect(ids).toHaveLength(6);
    expect(ids.every((id) => byId.get(id)!.objectiveId === "1.1")).toBe(true);
  });
});

describe("remediation plan", () => {
  it("targets the objective with the lowest mastery score", () => {
    const plan = remediationPlan(QUESTIONS, [], [mastery("1.1", 80), mastery("1.2", 40), mastery("1.3", 60)], ["1.1", "1.2", "1.3"], 8);
    expect(plan?.objectiveId).toBe("1.2");
    expect(plan?.questionIds).toHaveLength(8);
    expect(plan?.questionIds.every((id) => byId.get(id)!.objectiveId === "1.2")).toBe(true);
  });

  it("treats an objective with no evidence as weakest", () => {
    const plan = remediationPlan(QUESTIONS, [], [mastery("1.1", 30), mastery("1.3", null)], ["1.1", "1.3"]);
    expect(plan?.objectiveId).toBe("1.3");
    expect(plan?.reason).toMatch(/No mastery evidence/);
  });

  it("returns null when no practice questions exist", () => {
    expect(remediationPlan(QUESTIONS, [], [], ["9.9"])).toBeNull();
  });
});

describe("cumulativeScope", () => {
  it("uses the review objectives and twelve questions on a review day", () => {
    expect(cumulativeScope({ objectiveIds: ["4.1", "4.2"], reviewObjectiveIds: ["4.1", "4.2", "4.3"], lessonIds: [] })).toEqual({ objectiveIds: ["4.1", "4.2", "4.3"], total: 12 });
  });

  it("falls back to the day's objectives when a review day lists no review objectives", () => {
    expect(cumulativeScope({ objectiveIds: ["1.1", "1.2"], reviewObjectiveIds: [], lessonIds: [] })).toEqual({ objectiveIds: ["1.1", "1.2"], total: 12 });
  });

  it("covers every objective of a day that teaches a lesson and closes a domain, three questions each", () => {
    const scope = cumulativeScope({ objectiveIds: ["5.6", "5.1", "5.2", "5.3", "5.4", "5.5"], reviewObjectiveIds: ["5.1", "5.2", "5.3", "5.4", "5.5", "2.5"], lessonIds: ["les-5-6-awareness"] });
    expect(scope.objectiveIds).toEqual(["5.1", "5.2", "5.3", "5.4", "5.5", "5.6"]);
    expect(scope.total).toBe(18);
  });

  it("gives the Day 50 quiz three questions from each Domain 5 objective", () => {
    const scope = cumulativeScope({ objectiveIds: ["5.6", "5.1", "5.2", "5.3", "5.4", "5.5"], reviewObjectiveIds: [], lessonIds: ["les-5-6-awareness"] });
    const ids = cumulativeQuizIds(QUESTIONS, [], scope.objectiveIds, scope.total);
    expect(ids).toHaveLength(18);
    for (const o of scope.objectiveIds) expect(ids.filter((id) => QUESTIONS.find((q) => q.id === id)?.objectiveId === o)).toHaveLength(3);
  });
});

const pool = (objectiveId: string) => QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && q.objectiveId === objectiveId).map((q) => q.id).sort();
const objectiveOf = (id: string) => byId.get(id)!.objectiveId;
const count = (ids: string[], objectiveId: string) => ids.filter((id) => objectiveOf(id) === objectiveId).length;

describe("drill on a mock exam's weakest objectives", () => {
  it("sizes a remediation block at about two and a half minutes a question", () => {
    expect([20, 30, 35, 40].map(remediationCount)).toEqual([8, 12, 14, 16]);
    expect(remediationCount(5)).toBe(4);
  });

  it("takes the exam's weakest objectives in the order given, up to the limit, with the misses as the reason", () => {
    const weak = [
      { objectiveId: "2.5", missed: 5, total: 7, pctCorrect: 29 },
      { objectiveId: "4.2", missed: 1, total: 2, pctCorrect: 50 },
      { objectiveId: "1.3", missed: 3, total: 7, pctCorrect: 57 },
      { objectiveId: "3.2", missed: 1, total: 4, pctCorrect: 75 },
    ];
    expect(examTargets(QUESTIONS, weak)).toEqual([
      { objectiveId: "2.5", reason: "Missed 5 of 7 on the exam." },
      { objectiveId: "4.2", reason: "Missed 1 of 2 on the exam." },
      { objectiveId: "1.3", reason: "Missed 3 of 7 on the exam." },
    ]);
    expect(examTargets(QUESTIONS, weak, 2).map((t) => t.objectiveId)).toEqual(["2.5", "4.2"]);
  });

  it("leaves out an objective that has no practice question", () => {
    const weak = [
      { objectiveId: "9.9", missed: 2, total: 2, pctCorrect: 0 },
      { objectiveId: "1.1", missed: 1, total: 4, pctCorrect: 75 },
    ];
    expect(examTargets(QUESTIONS, weak).map((t) => t.objectiveId)).toEqual(["1.1"]);
  });

  it("falls back on the lowest mastery scores, an objective with no score counting as weakest", () => {
    const targets = masteryTargets(QUESTIONS, [mastery("1.1", 80), mastery("1.2", 35), mastery("1.3", null), mastery("2.1", 50)], ["1.1", "1.2", "1.3", "2.1", "2.2"]);
    // 2.2 has no mastery result at all and 1.3 has no score: both count as unknown, in objective order.
    expect(targets).toEqual([
      { objectiveId: "1.3", reason: "No mastery evidence yet." },
      { objectiveId: "2.2", reason: "No mastery evidence yet." },
      { objectiveId: "1.2", reason: "Mastery score 35." },
    ]);
  });

  it("shares the questions evenly, the first target getting the extra one, and takes the objectives in turn", () => {
    const d = drill(QUESTIONS, [], [{ objectiveId: "2.5", reason: "a" }, { objectiveId: "4.1", reason: "b" }, { objectiveId: "1.3", reason: "c" }], 16)!;
    expect(d.questionIds).toHaveLength(16);
    expect(new Set(d.questionIds).size).toBe(16);
    expect(d.targets.map((t) => [t.objectiveId, t.questionIds.length])).toEqual([["2.5", 6], ["4.1", 5], ["1.3", 5]]);
    expect(d.questionIds.slice(0, 6).map(objectiveOf)).toEqual(["2.5", "4.1", "1.3", "2.5", "4.1", "1.3"]);
    for (const id of d.questionIds) expect(["practice", "lesson-check"]).toContain(byId.get(id)!.pool);
  });

  it("gives the unused share of a small objective to the others", () => {
    // 4.2 has six practice questions; a 16-question drill on 4.2 and 2.6 (eight) uses all fourteen.
    const d = drill(QUESTIONS, [], [{ objectiveId: "4.2", reason: "a" }, { objectiveId: "2.6", reason: "b" }], 16)!;
    expect(d.targets.map((t) => t.questionIds.length)).toEqual([pool("4.2").length, pool("2.6").length]);
    expect(d.questionIds).toHaveLength(pool("4.2").length + pool("2.6").length);
  });

  it("serves questions missed before first, then never seen, then answered correctly longest ago", () => {
    const ids = pool("5.2");
    const d = drill(QUESTIONS, [attempt(ids[5], false, "2026-12-01T00:00:00.000Z"), attempt(ids[0], true, "2026-12-02T00:00:00.000Z"), attempt(ids[1], true, "2026-12-01T00:00:00.000Z")], [{ objectiveId: "5.2", reason: "a" }], ids.length)!;
    expect(d.questionIds[0]).toBe(ids[5]);
    expect(d.questionIds.slice(-2)).toEqual([ids[1], ids[0]]);
  });

  it("is null when the targets have no practice question", () => {
    expect(drill(QUESTIONS, [], [{ objectiveId: "9.9", reason: "a" }], 8)).toBeNull();
    expect(drill(QUESTIONS, [], [], 8)).toBeNull();
  });
});

describe("weak-topic quiz after a drill", () => {
  const since = "2027-01-10T15:00:00.000Z";

  it("spreads the questions over the drilled objectives", () => {
    const ids = weakTopicQuizIds(QUESTIONS, [], ["2.5", "4.1", "1.3"], 12, since);
    expect(ids).toHaveLength(12);
    expect(["2.5", "4.1", "1.3"].map((o) => count(ids, o))).toEqual([4, 4, 4]);
  });

  it("prefers questions never answered, and keeps the ones answered in today's drill for last", () => {
    const ids = pool("5.3"); // twelve questions
    const drilledWrong = attempt(ids[0], false, "2027-01-10T15:10:00.000Z");
    const drilledRight = attempt(ids[1], true, "2027-01-10T15:11:00.000Z");
    const oldWrong = attempt(ids[2], false, "2026-12-20T00:00:00.000Z");
    const oldRight = attempt(ids[3], true, "2026-12-20T00:00:00.000Z");
    const all = weakTopicQuizIds(QUESTIONS, [drilledWrong, drilledRight, oldWrong, oldRight], ["5.3"], ids.length, since);
    expect(all.slice(0, 8)).toEqual(ids.slice(4)); // never answered, in id order
    expect(all.slice(8)).toEqual([ids[2], ids[3], ids[0], ids[1]]); // missed earlier, right earlier, then today's: missed, right
    // A quiz shorter than the unseen questions never repeats the drill.
    const short = weakTopicQuizIds(QUESTIONS, [drilledWrong, drilledRight], ["5.3"], 6, since);
    expect(short).not.toContain(ids[0]);
    expect(short).not.toContain(ids[1]);
  });
});

describe("mixed quiz of unseen questions", () => {
  const domains = [
    { id: "1", weight: 16 },
    { id: "2", weight: 24 },
    { id: "3", weight: 19 },
    { id: "4", weight: 27 },
    { id: "5", weight: 14 },
  ];
  const domainOf = (id: string) => byId.get(id)!.domain;

  it("splits a total by weight into whole numbers that add up", () => {
    expect(quotas([16, 24, 19, 27, 14], 20)).toEqual([3, 5, 4, 5, 3]);
    expect(quotas([16, 24, 19, 27, 14], 90)).toEqual([14, 22, 17, 24, 13]);
    expect(quotas([1, 1, 1], 2)).toEqual([1, 1, 0]);
    expect(quotas([0, 0], 5)).toEqual([0, 0]);
  });

  it("serves twenty unseen questions split 3/5/4/5/3 over the domains, from the review pools", () => {
    const quiz = mixedUnseenQuiz(QUESTIONS, [], domains, 20);
    expect(quiz.questionIds).toHaveLength(20);
    expect(new Set(quiz.questionIds).size).toBe(20);
    expect(quiz.unseen).toBe(20);
    expect(domains.map((d) => quiz.questionIds.filter((id) => domainOf(id) === d.id).length)).toEqual([3, 5, 4, 5, 3]);
    for (const id of quiz.questionIds) expect(["practice", "lesson-check"]).toContain(byId.get(id)!.pool);
    // The domains are taken in turn.
    expect(quiz.questionIds.slice(0, 5).map(domainOf)).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("never serves a question that was answered while the domain still has unseen ones", () => {
    const seen = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && q.id.endsWith("1")).map((q) => attempt(q.id, true, "2026-12-20T00:00:00.000Z"));
    const quiz = mixedUnseenQuiz(QUESTIONS, seen, domains, 20);
    const seenIds = new Set(seen.map((a) => a.questionId));
    expect(quiz.questionIds.some((id) => seenIds.has(id))).toBe(false);
    expect(quiz.unseen).toBe(20);
  });

  it("starts each domain with the objective practised longest ago", () => {
    // Everything in domain 5 was practised except 5.4, and 5.2 was practised most recently.
    const stamp: Record<string, string> = { "5.1": "2026-12-03", "5.2": "2026-12-09", "5.3": "2026-12-05", "5.5": "2026-12-04", "5.6": "2026-12-06" };
    const history = Object.entries(stamp).map(([o, day]) => attempt(pool(o)[0], true, `${day}T00:00:00.000Z`));
    const quiz = mixedUnseenQuiz(QUESTIONS, history, domains, 20);
    expect(quiz.questionIds.filter((id) => domainOf(id) === "5").map(objectiveOf)).toEqual(["5.4", "5.1", "5.5"]);
  });

  it("fills in with missed questions, then the ones answered correctly longest ago, when a domain has no unseen question left", () => {
    const d5 = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && q.domain === "5");
    // The missed question is in the objective practised most recently, so taking the objectives in turn alone would not reach it.
    const missed = pool("5.6")[3];
    const oldest = pool("5.1")[2];
    const history = d5.map((q) => attempt(q.id, q.id !== missed, q.id === oldest ? "2026-11-01T00:00:00.000Z" : `2026-12-0${q.objectiveId.slice(2)}T00:00:00.000Z`));
    const quiz = mixedUnseenQuiz(QUESTIONS, history, domains, 20);
    const fromD5 = quiz.questionIds.filter((id) => domainOf(id) === "5");
    expect(fromD5).toHaveLength(3);
    expect(fromD5[0]).toBe(missed);
    expect(fromD5[1]).toBe(oldest);
    expect(quiz.unseen).toBe(17);
  });
});
