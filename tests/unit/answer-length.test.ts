import { describe, expect, it } from "vitest";
import { ANSWER_LENGTH_MIN_SAMPLE, ANSWER_LENGTH_WARN_PCT, answerLengthStat } from "@/lib/validation/answer-length";
import { validateContent } from "@/lib/validation/validate";
import { currentBundle } from "@/lib/validation/bundle";
import type { Question } from "@/lib/content/schemas";

/** A question whose choices have exactly the given text lengths; the first one is correct unless `correct` says otherwise. */
function q(lengths: number[], opts: { correct?: string[]; type?: Question["type"] } = {}): Question {
  const ids = "abcdefgh".split("");
  return {
    id: "q-1-1-001",
    examVersion: "SY0-801",
    domain: "1",
    objectiveId: "1.1",
    subtopicId: "1.1.a",
    topic: "Fixture",
    difficulty: "exam",
    type: opts.type ?? "single",
    pool: "mock",
    stem: "A fixture question used only to measure choice lengths?",
    choices: lengths.map((n, i) => ({ id: ids[i], text: "x".repeat(n), rationale: "Fixture rationale text." })),
    correct: opts.correct ?? ["a"],
    explanation: "A fixture explanation that is long enough to pass the schema.",
    lessonId: "lesson-fixture",
    sourceIds: ["source-fixture"],
    status: "authored",
  } as Question;
}

describe("answerLengthStat", () => {
  it("counts a correct choice that is strictly longer than every other choice", () => {
    const s = answerLengthStat([q([40, 20, 20, 20]), q([20, 40, 20, 20]), q([20, 20, 20, 40])]);
    expect(s.single).toBe(3);
    expect(s.correctLongest).toBe(1);
    expect(s.pct).toBe(33);
  });

  it("does not count a tie for longest", () => {
    const s = answerLengthStat([q([40, 40, 20, 20]), q([30, 30, 30, 30])]);
    expect(s.correctLongest).toBe(0);
    expect(s.pct).toBe(0);
  });

  it("looks at the keyed choice, wherever it sits in the list", () => {
    const s = answerLengthStat([q([10, 10, 50, 10], { correct: ["c"] }), q([10, 10, 50, 10], { correct: ["b"] })]);
    expect(s.correctLongest).toBe(1);
  });

  it("ignores multiple-response questions", () => {
    const s = answerLengthStat([q([50, 50, 10, 10, 10], { type: "multiple", correct: ["a", "b"] }), q([50, 10, 10, 10])]);
    expect(s.single).toBe(1);
    expect(s.correctLongest).toBe(1);
    expect(s.pct).toBe(100);
  });

  it("reports what chance would give from the number of choices", () => {
    expect(answerLengthStat([q([10, 20, 30, 40])]).chancePct).toBe(25);
    expect(answerLengthStat([q([10, 20, 30, 40, 50])]).chancePct).toBe(20);
    // One four-choice and one three-choice question: (1/4 + 1/3) / 2 = 29%.
    expect(answerLengthStat([q([10, 20, 30, 40]), q([10, 20, 30])]).chancePct).toBe(29);
  });

  it("returns zeros for an empty list instead of dividing by zero", () => {
    expect(answerLengthStat([])).toEqual({ single: 0, correctLongest: 0, pct: 0, chancePct: 0 });
  });
});

describe("answer length on the written mock exams", () => {
  const bundle = currentBundle();
  const report = validateContent(bundle);

  it("reports the measurement for every form", () => {
    for (const f of report.examForms) {
      expect(f.answerLength.single, f.formId).toBeLessThanOrEqual(f.have);
      expect(f.answerLength.correctLongest, f.formId).toBeLessThanOrEqual(f.answerLength.single);
    }
  });

  it("every written mock exam stays under the warning threshold", () => {
    const ready = report.examForms.filter((f) => f.ready);
    expect(ready.map((f) => f.formId)).toEqual(["mock-1", "mock-2", "mock-3", "mock-4", "mock-5"]);
    for (const f of ready) {
      expect(f.answerLength.pct, f.formId).toBeLessThan(ANSWER_LENGTH_WARN_PCT);
      expect(report.warnings.some((w) => w.startsWith(`exam form ${f.formId}:`) && w.includes("longest")), f.formId).toBe(false);
    }
  });

  it("warns when a ready form's correct choices are the longest too often", () => {
    const form = bundle.examForms!.find((f) => f.id === "mock-2")!;
    const onForm = new Set(form.questionIds);
    // Pad every correct choice on the form so it is the longest one.
    const padded = bundle.questions.map((question) => {
      if (!onForm.has(question.id) || question.type !== "single") return question;
      const longest = Math.max(...question.choices.map((c) => c.text.length));
      return {
        ...question,
        choices: question.choices.map((c) => (c.id === question.correct[0] ? { ...c, text: c.text.padEnd(longest + 5, ".") } : c)),
      };
    });
    const r = validateContent({ ...bundle, questions: padded });
    const stat = r.examForms.find((f) => f.formId === "mock-2")!.answerLength;
    expect(stat.correctLongest).toBe(stat.single);
    expect(stat.pct).toBe(100);
    expect(r.warnings.some((w) => w.startsWith("exam form mock-2: the correct choice is the longest in") && w.includes("Even out the choice lengths."))).toBe(true);
    // A giveaway is a quality warning, not a reason to block the content.
    expect(r.errors.filter((e) => e.includes("longest"))).toEqual([]);
  });

  it("measures the practice, lesson-check and diagnostic pools as well", () => {
    expect(report.answerLengthByPool.map((p) => p.pool)).toEqual(["practice", "lesson-check", "diagnostic"]);
    for (const p of report.answerLengthByPool) {
      const inPool = bundle.questions.filter((question) => question.pool === p.pool && question.type === "single").length;
      expect(p.stat.single, p.pool).toBe(inPool);
      const warned = report.warnings.some((w) => w.startsWith(`${p.pool} questions:`) && w.includes("longest"));
      expect(warned, p.pool).toBe(p.stat.pct >= ANSWER_LENGTH_WARN_PCT);
    }
  });

  it("does not warn about a pool that is too small to judge", () => {
    const few = bundle.questions.filter((question) => question.pool === "practice" && question.type === "single").slice(0, ANSWER_LENGTH_MIN_SAMPLE - 1);
    const padded = few.map((question) => {
      const longest = Math.max(...question.choices.map((c) => c.text.length));
      return { ...question, choices: question.choices.map((c) => (c.id === question.correct[0] ? { ...c, text: c.text.padEnd(longest + 5, ".") } : c)) };
    });
    const r = validateContent({ ...bundle, questions: [...bundle.questions.filter((question) => question.pool !== "practice"), ...padded] });
    const practice = r.answerLengthByPool.find((p) => p.pool === "practice")!;
    expect(practice.stat.pct).toBe(100);
    expect(r.warnings.some((w) => w.startsWith("practice questions:") && w.includes("longest"))).toBe(false);
  });

  it("does not warn about a form that is only partly written", () => {
    // Every form is written now, so cut mock exam 5 back to its first 40 questions
    // and make every correct choice on it the longest one.
    const whole = bundle.examForms!.find((f) => f.id === "mock-5")!;
    const kept = new Set(whole.questionIds.slice(0, 40));
    const dropped = new Set(whole.questionIds.slice(40));
    const forms = bundle.examForms!.map((f) => (f.id === "mock-5" ? { ...f, questionIds: [...kept] } : f));
    const questions = bundle.questions
      .filter((question) => !dropped.has(question.id))
      .map((question) => {
        if (!kept.has(question.id) || question.type !== "single") return question;
        const longest = Math.max(...question.choices.map((c) => c.text.length));
        return { ...question, choices: question.choices.map((c) => (c.id === question.correct[0] ? { ...c, text: c.text.padEnd(longest + 5, ".") } : c)) };
      });
    const r = validateContent({ ...bundle, questions, examForms: forms });
    const partial = r.examForms.find((f) => f.formId === "mock-5")!;
    expect(partial.ready).toBe(false);
    expect(partial.answerLength.pct).toBe(100);
    expect(r.warnings.some((w) => w.startsWith("exam form mock-5:") && w.includes("longest"))).toBe(false);
  });
});
