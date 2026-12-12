import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/content";
import { cumulativeQuizIds, cumulativeScope, remediationPlan } from "@/lib/scheduling/review-sets";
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
  return { objectiveId, level: "learning", score, confidence: 0.5, distinctQuestions: 0, accuracy: null, retention: null, lastCorrectAt: null, reasons: [] };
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
