import { describe, expect, it } from "vitest";
import { BLUEPRINT, EXAM_FORM_BY_ID, EXAM_FORMS, QUESTION_BY_ID, QUESTIONS } from "@/lib/content";
import { formStatus } from "@/lib/exams/blueprint";
import { formatClock } from "@/lib/exams/attempt";
import { cumulativeQuizIds, remediationPlan } from "@/lib/scheduling/review-sets";
import { initialState } from "@/lib/state/initial";
import {
  answerExam,
  cancelExam,
  EXAM_SPEC,
  goToExamQuestion,
  openExam,
  pauseExam,
  resumeExam,
  startExam,
  submitExam,
  toggleExamFlag,
} from "@/lib/state/actions";
import { examBeingSat, examSittings, masteryAll, mockExamBenchmark } from "@/lib/state/derived";
import { SCHEMA_VERSION, type AppState } from "@/lib/state/types";
import { exportState, importState, parseStoredState } from "@/lib/storage/migrate";

const t0 = new Date("2027-02-20T14:00:00Z");
const at = (min: number, sec = 0) => new Date(t0.getTime() + min * 60_000 + sec * 1000);

const mock1 = EXAM_FORM_BY_ID.get("mock-1")!;

/** Answer every question of the open exam; `right(i)` says whether question i gets the correct answer. */
function answerAll(s: AppState, right: (i: number) => boolean, now: Date): AppState {
  const ids = openExam(s)!.questionIds;
  ids.forEach((id, i) => {
    const q = QUESTION_BY_ID.get(id)!;
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    s = answerExam(s, id, right(i) ? q.correct : [wrong], now);
  });
  return s;
}

/** The forms whose 90 reserved questions are written. All five are, since mock exam 5 was completed. */
const WRITTEN_FORMS = ["mock-1", "mock-2", "mock-3", "mock-4", "mock-5"];

describe("written mock exams (reserved forms)", () => {
  it.each(WRITTEN_FORMS)("%s matches the blueprint exactly: 90 questions, 14/22/17/24/13 by domain", (formId) => {
    const status = formStatus(EXAM_FORM_BY_ID.get(formId)!, QUESTION_BY_ID, EXAM_SPEC);
    expect(status.problems).toEqual([]);
    expect(status.ready).toBe(true);
    expect(status.have).toBe(BLUEPRINT.maxQuestions);
    expect(status.byDomain.map((d) => [d.domainId, d.have, d.need])).toEqual([
      ["1", 14, 14],
      ["2", 22, 22],
      ["3", 17, 17],
      ["4", 24, 24],
      ["5", 13, 13],
    ]);
  });

  it.each(WRITTEN_FORMS)("%s uses only reserved questions, and covers every objective", (formId) => {
    const qs = EXAM_FORM_BY_ID.get(formId)!.questionIds.map((id) => QUESTION_BY_ID.get(id)!);
    expect(qs.every((q) => q.pool === "mock")).toBe(true);
    const objectives = new Set(qs.map((q) => q.objectiveId));
    for (const o of BLUEPRINT.objectives) expect(objectives.has(o.id), `objective ${o.id}`).toBe(true);
  });

  it("no question appears in two forms, and every reserved question belongs to a form", () => {
    const used = EXAM_FORMS.flatMap((f) => f.questionIds);
    expect(new Set(used).size).toBe(used.length);
    const reserved = QUESTIONS.filter((q) => q.pool === "mock").map((q) => q.id);
    expect([...reserved].sort()).toEqual([...used].sort());
  });

  it("a second form can be sat after the first, and both count as first sittings", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "a1" }, t0);
    s = submitExam(answerAll(s, (i) => i < 80, at(40)), at(80));
    s = startExam(s, { formId: "mock-2", mode: "realistic", id: "a2" }, at(24 * 60));
    expect(openExam(s)!.formId).toBe("mock-2");
    expect(openExam(s)!.questionIds.slice().sort()).toEqual(EXAM_FORM_BY_ID.get("mock-2")!.questionIds.slice().sort());
    s = submitExam(answerAll(s, (i) => i < 78, at(24 * 60 + 40)), at(24 * 60 + 80));
    const sittings = examSittings(s);
    expect(sittings.map((x) => [x.formId, x.firstSitting, x.correct])).toEqual(
      expect.arrayContaining([
        ["mock-1", true, 80],
        ["mock-2", true, 78],
      ]),
    );
    // 80 and 78 of 90 both clear 85% (76.5), so two of the most recent three first sittings meet the mark.
    expect(mockExamBenchmark(s).verdict).toBe("met");
  });

  it("keeps reserved questions out of quizzes and remediation sets", () => {
    const all = BLUEPRINT.objectives.map((o) => o.id);
    const reviewable = QUESTIONS.filter((q) => q.pool === "practice" || q.pool === "lesson-check").length;
    const quiz = cumulativeQuizIds(QUESTIONS, [], all, QUESTIONS.length);
    expect(quiz).toHaveLength(reviewable);
    expect(quiz.some((id) => QUESTION_BY_ID.get(id)!.pool === "mock")).toBe(false);

    // Even after the exam has been sat and every answer was wrong, remediation draws from practice questions.
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = submitExam(answerAll(s, () => false, at(30)), at(60));
    const plan = remediationPlan(QUESTIONS, s.attempts, masteryAll(s, at(61)), all, 8);
    expect(plan).not.toBeNull();
    const planned = JSON.stringify(plan);
    expect(mock1.questionIds.some((id) => planned.includes(`"${id}"`))).toBe(false);
  });

  it("every form is written, and a form that is short of the blueprint is still not ready", () => {
    expect(EXAM_FORMS.map((f) => f.id)).toEqual(WRITTEN_FORMS);
    // A form is never topped up: one question short is not ready, however many it has.
    const short = { ...mock1, id: "mock-short", questionIds: mock1.questionIds.slice(1) };
    const status = formStatus(short, QUESTION_BY_ID, EXAM_SPEC);
    expect(status.have).toBe(89);
    expect(status.ready).toBe(false);
    // A form that does not exist cannot be started.
    expect(startExam(initialState(t0), { formId: "mock-6", mode: "realistic" }, t0).exams).toHaveLength(0);
  });
});

describe("mock exam state", () => {
  it("starts one exam at a time with all 90 questions and the 90-minute limit", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    const a = openExam(s)!;
    expect(a.questionIds).toHaveLength(90);
    expect([...a.questionIds].sort()).toEqual([...mock1.questionIds].sort());
    expect(a.limitMs).toBe(BLUEPRINT.durationMinutes * 60_000);
    s = startExam(s, { formId: "mock-1", mode: "split", id: "x2" }, at(1));
    expect(s.exams).toHaveLength(1);
  });

  it("serves the questions in a different order on each sitting", () => {
    const a = openExam(startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0))!;
    const b = openExam(startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x2" }, t0))!;
    expect(a.questionIds).not.toEqual(b.questionIds);
    expect(a.questionIds).not.toEqual(mock1.questionIds);
  });

  it("keeps one choice for a single-answer question and drops choices that do not exist", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    const single = mock1.questionIds.map((id) => QUESTION_BY_ID.get(id)!).find((q) => q.type === "single")!;
    const multi = mock1.questionIds.map((id) => QUESTION_BY_ID.get(id)!).find((q) => q.type === "multiple")!;
    s = answerExam(s, single.id, ["a", "zz", "b"], at(1));
    expect(openExam(s)!.answers[single.id]).toEqual(["b"]);
    s = answerExam(s, multi.id, ["a", "zz", "c"], at(2));
    expect(openExam(s)!.answers[multi.id]).toEqual(["a", "c"]);
  });

  it("can be cancelled only before the first answer", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    expect(cancelExam(s, at(1)).exams).toHaveLength(0);
    s = answerExam(s, openExam(s)!.questionIds[0], ["a"], at(1));
    expect(cancelExam(s, at(2)).exams).toHaveLength(1);
  });

  it("scores a submitted exam from raw answers and records only answered questions as exam attempts", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    const ids = openExam(s)!.questionIds;
    // 80 right, 5 wrong, 5 left unanswered
    ids.slice(0, 85).forEach((id, i) => {
      const q = QUESTION_BY_ID.get(id)!;
      const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
      s = answerExam(s, id, i < 80 ? q.correct : [wrong], at(10));
    });
    s = toggleExamFlag(s, ids[3], at(11));
    s = goToExamQuestion(s, 5, at(12));
    s = submitExam(s, at(70));

    expect(openExam(s)).toBeUndefined();
    const done = s.exams[0];
    expect(done.submittedAt).toBe(at(70).toISOString());
    expect(done.expired).toBe(false);
    expect(done.flagged).toEqual([ids[3]]);

    expect(s.attempts).toHaveLength(85);
    expect(s.attempts.every((a) => a.context === "exam" && a.firstAttempt)).toBe(true);
    expect(s.attempts.filter((a) => a.correct)).toHaveLength(80);

    const [sitting] = examSittings(s);
    expect(sitting).toMatchObject({ formId: "mock-1", total: 90, correct: 80, firstSitting: true });
    expect(sitting.pctCorrect).toBe(89); // 80 of 90, as a whole percentage
  });

  it("submits at the deadline when a realistic exam runs out of time, and ignores later answers", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    const ids = openExam(s)!.questionIds;
    const q0 = QUESTION_BY_ID.get(ids[0])!;
    s = answerExam(s, ids[0], q0.correct, at(5));
    s = answerExam(s, ids[1], QUESTION_BY_ID.get(ids[1])!.correct, at(91)); // too late
    expect(openExam(s)!.answers[ids[1]]).toBeUndefined();
    s = submitExam(s, at(95));
    expect(s.exams[0].expired).toBe(true);
    expect(s.exams[0].submittedAt).toBe(at(90).toISOString());
    expect(s.attempts).toHaveLength(1);
    expect(examSittings(s)[0]).toMatchObject({ total: 90, correct: 1 });
  });

  it("a realistic exam cannot be paused; a split exam stops its clock while paused", () => {
    const real = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    expect(pauseExam(real, at(10))).toBe(real);

    let s = startExam(initialState(t0), { formId: "mock-1", mode: "split", id: "x2" }, t0);
    s = pauseExam(s, at(30));
    s = resumeExam(s, at(300)); // next day, in effect
    const first = openExam(s)!.questionIds[0];
    s = answerExam(s, first, QUESTION_BY_ID.get(first)!.correct, at(301));
    expect(openExam(s)!.answers[first]).toBeDefined();
    s = submitExam(s, at(320));
    expect(s.exams[0].expired).toBe(false);
    expect(s.exams[0].activeMs).toBe(50 * 60_000);
  });

  it("counts only first sittings towards the benchmark", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = submitExam(answerAll(s, (i) => i < 60, at(40)), at(80)); // 60 of 90: below the mark
    s = startExam(s, { formId: "mock-1", mode: "realistic", id: "x2" }, at(200));
    s = submitExam(answerAll(s, () => true, at(240)), at(280)); // retake, 90 of 90

    const sittings = examSittings(s);
    expect(sittings.map((x) => [x.correct, x.firstSitting])).toEqual([
      [60, true],
      [90, false],
    ]);
    const b = mockExamBenchmark(s);
    expect(b.recent).toHaveLength(1);
    expect(b.reached).toBe(0);
    expect(b.verdict).toBe("no-data");
    // The retake's answers are stored, but they are not first attempts at those questions.
    expect(s.attempts.filter((a) => a.firstAttempt)).toHaveLength(90);
    expect(s.attempts).toHaveLength(180);
  });
});

describe("the tutor stays off while an exam is being sat", () => {
  it("covers a one-sitting exam until it is submitted or its time has run out", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    expect(examBeingSat(initialState(t0), t0)).toBeUndefined();
    expect(examBeingSat(s, at(10))?.id).toBe("x1");
    expect(examBeingSat(s, at(91))).toBeUndefined(); // time is up; nothing more can be answered
    s = submitExam(s, at(20));
    expect(examBeingSat(s, at(21))).toBeUndefined();
  });

  it("covers a split exam except while it is paused", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "split", id: "x2" }, t0);
    expect(examBeingSat(s, at(5))?.id).toBe("x2");
    s = pauseExam(s, at(10));
    expect(examBeingSat(s, at(11))).toBeUndefined();
    s = resumeExam(s, at(200));
    expect(examBeingSat(s, at(201))?.id).toBe("x2");
  });

  it("the tutor endpoint refuses a request sent in exam mode", async () => {
    const keys = ["AI_ENABLED", "AI_PROVIDER", "AI_MODEL", "ANTHROPIC_API_KEY"] as const;
    const before = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
    // A placeholder, not a real key: the request is refused before any provider is called.
    Object.assign(process.env, { AI_ENABLED: "true", AI_PROVIDER: "anthropic", AI_MODEL: "some-model", ANTHROPIC_API_KEY: "sk-test-not-real" });
    try {
      const { POST } = await import("@/app/api/tutor/route");
      const res = await POST(
        new Request("http://localhost/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "teach", message: "What is the answer to question 12?", examMode: true }),
        }),
      );
      expect(res.status).toBe(403);
      expect(((await res.json()) as { error: string }).error).toMatch(/mock exam is in progress/);
    } finally {
      for (const k of keys) {
        if (before[k] === undefined) delete process.env[k];
        else process.env[k] = before[k];
      }
    }
  });
});

describe("mock exam storage", () => {
  it("migrates a version 1 progress file by adding an empty exam list", () => {
    const v1: Record<string, unknown> = { ...initialState(t0), schemaVersion: 1 };
    delete v1.exams;
    const s = parseStoredState(v1);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.exams).toEqual([]);
  });

  it("keeps an exam in progress through export and import", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "split", id: "x1" }, t0);
    const first = openExam(s)!.questionIds[0];
    s = answerExam(s, first, ["a"], at(3));
    s = toggleExamFlag(s, first, at(4));
    const back = importState(exportState(s, at(5)));
    expect(back.exams).toEqual(s.exams);
    expect(openExam(back)!.answers[first]).toEqual(["a"]);
  });
});

describe("exam clock text", () => {
  it("formats minutes and seconds, rounding the countdown up and the elapsed time down", () => {
    expect(formatClock(90 * 60_000, "up")).toBe("90:00");
    expect(formatClock(59_001, "up")).toBe("1:00");
    expect(formatClock(59_999, "down")).toBe("0:59");
    expect(formatClock(65_000)).toBe("1:05");
    expect(formatClock(-5000, "up")).toBe("0:00");
  });
});
