import { describe, expect, it } from "vitest";
import { validateContent } from "@/lib/validation/validate";
import { currentBundle } from "@/lib/validation/bundle";
import { BLUEPRINT, CURRICULUM, LESSONS, QUESTIONS, QUESTION_BY_ID } from "@/lib/content";
import { DIAGNOSTIC_QUESTIONS } from "@/content/questions/diagnostic";

describe("content validation", () => {
  const report = validateContent(currentBundle());

  it("has no validation errors", () => {
    expect(report.errors).toEqual([]);
  });

  it("matches the verified SY0-801 blueprint", () => {
    expect(BLUEPRINT.examVersion).toBe("SY0-801");
    expect(BLUEPRINT.domains.map((d) => d.weight)).toEqual([16, 24, 19, 27, 14]);
    expect(BLUEPRINT.objectives).toHaveLength(27);
    expect(report.counts.subtopics).toBe(118);
  });

  it("schedules exactly 60 days, in order", () => {
    expect(CURRICULUM.map((d) => d.day)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
  });

  it("every lesson check points at an existing lesson-check question", () => {
    for (const l of LESSONS) {
      for (const c of l.checks) {
        const q = QUESTION_BY_ID.get(c.questionId);
        expect(q, c.questionId).toBeDefined();
        expect(q!.pool).toBe("lesson-check");
      }
    }
  });

  it("diagnostic has 50 questions covering all 27 objectives", () => {
    expect(DIAGNOSTIC_QUESTIONS).toHaveLength(50);
    expect(DIAGNOSTIC_QUESTIONS.every((q) => q.pool === "diagnostic")).toBe(true);
    expect(new Set(DIAGNOSTIC_QUESTIONS.map((q) => q.objectiveId)).size).toBe(27);
  });

  it("every question explains every choice", () => {
    for (const q of QUESTIONS) for (const c of q.choices) expect(c.rationale.length, `${q.id}/${c.id}`).toBeGreaterThanOrEqual(15);
  });

  it("rejects a bundle with a broken answer key", () => {
    const b = currentBundle();
    const bad = { ...b.questions[0], correct: ["h"] };
    const r = validateContent({ ...b, questions: [bad, ...b.questions.slice(1)] });
    expect(r.errors.some((e) => e.includes("answer key"))).toBe(true);
  });

  it("rejects content that cites an unverified source", () => {
    const b = currentBundle();
    const cited = b.lessons[0].sourceIds[0];
    const r = validateContent({ ...b, sources: b.sources.map((s) => (s.id === cited ? { ...s, verified: false } : s)) });
    expect(r.errors.some((e) => e.includes(cited))).toBe(true);
  });
});
