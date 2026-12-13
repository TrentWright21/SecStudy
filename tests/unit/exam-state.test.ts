import { describe, expect, it } from "vitest";
import { BLUEPRINT, EXAM_FORM_BY_ID, EXAM_FORM_OF_PBQ, EXAM_FORMS, PBQ_BY_ID, PBQ_SETS, PBQS, QUESTION_BY_ID, QUESTIONS, isPrerequisite } from "@/lib/content";
import { formStatus, MOCK_EXAM_PBQS } from "@/lib/exams/blueprint";
import { examPbqAttemptId, formatClock } from "@/lib/exams/attempt";
import { scoreExamPbqs } from "@/lib/exams/results";
import { initialResponse } from "@/lib/pbq/response";
import { practicePbqs, unseenExamOutcomes } from "@/lib/pbq/stats";
import { cumulativeQuizIds, remediationPlan } from "@/lib/scheduling/review-sets";
import { initialState } from "@/lib/state/initial";
import {
  answerExam,
  answerExamPbq,
  cancelExam,
  EXAM_SPEC,
  examUntouched,
  goToExamQuestion,
  openExam,
  pauseExam,
  resumeExam,
  startExam,
  startPbq,
  submitExam,
  submitPbq,
  toggleExamFlag,
} from "@/lib/state/actions";
import { examBeingSat, examSittings, masteryAll, mockExamBenchmark, pbqReadiness, pbqResults } from "@/lib/state/derived";
import { SCHEMA_VERSION, type AppState } from "@/lib/state/types";
import { exportState, importState, parseStoredState } from "@/lib/storage/migrate";
import { modelResponses } from "../helpers/pbq";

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

/** Enter the answer key for the open exam's performance-based questions; `which(i)` says whether PBQ i is answered at all. */
function answerPbqs(s: AppState, which: (i: number) => boolean, now: Date): AppState {
  openExam(s)!.pbqIds.forEach((pbqId, i) => {
    if (!which(i)) return;
    const pbq = PBQ_BY_ID.get(pbqId)!;
    const model = modelResponses(pbq);
    for (const part of pbq.parts) s = answerExamPbq(s, { pbqId, partId: part.id, response: model[part.id] }, now);
  });
  return s;
}

/** The forms whose 90 reserved questions are written. All five are, since mock exam 5 was completed. */
const WRITTEN_FORMS = ["mock-1", "mock-2", "mock-3", "mock-4", "mock-5"];

describe("written mock exams (reserved forms)", () => {
  it.each(WRITTEN_FORMS)("%s matches the blueprint exactly: 90 questions, 14/22/17/24/13 by domain", (formId) => {
    const status = formStatus(EXAM_FORM_BY_ID.get(formId)!, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID);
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
    // A quiz over every exam objective reaches every practice and lesson-check question on one, and nothing else:
    // no reserved question and no prerequisite question (Day 3), which is on no objective.
    const reviewable = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && !isPrerequisite(q.objectiveId)).length;
    const quiz = cumulativeQuizIds(QUESTIONS, [], all, QUESTIONS.length);
    expect(quiz).toHaveLength(reviewable);
    expect(quiz.some((id) => QUESTION_BY_ID.get(id)!.pool === "mock")).toBe(false);
    expect(quiz.some((id) => isPrerequisite(QUESTION_BY_ID.get(id)!.objectiveId))).toBe(false);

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
    const status = formStatus(short, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID);
    expect(status.have).toBe(89);
    expect(status.ready).toBe(false);
    // The same goes for its performance-based questions: two of three is not ready.
    const noPbq = formStatus({ ...mock1, id: "mock-short", pbqIds: mock1.pbqIds.slice(1) }, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID);
    expect(noPbq.have).toBe(90);
    expect(noPbq.ready).toBe(false);
    // A form that does not exist cannot be started.
    expect(startExam(initialState(t0), { formId: "mock-6", mode: "realistic" }, t0).exams).toHaveLength(0);
  });
});

describe("performance-based questions on the mock exams", () => {
  it("every form opens with three written PBQs from three different domains", () => {
    expect(EXAM_SPEC.pbqs).toBe(MOCK_EXAM_PBQS);
    for (const form of EXAM_FORMS) {
      expect(form.pbqIds, form.id).toHaveLength(MOCK_EXAM_PBQS);
      const pbqs = form.pbqIds.map((id) => PBQ_BY_ID.get(id)!);
      expect(pbqs.every(Boolean), form.id).toBe(true);
      expect(new Set(pbqs.map((p) => p.objectiveIds[0].split(".")[0])).size, `${form.id} domains`).toBe(MOCK_EXAM_PBQS);
      expect(formStatus(form, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID).pbqs).toEqual({ have: 3, need: 3 });
      // The three share the clock with 90 questions, so they must leave most of it.
      expect(pbqs.reduce((n, p) => n + p.estimatedMinutes, 0), `${form.id} minutes`).toBeLessThanOrEqual(30);
    }
  });

  it("no PBQ opens two exams, and none of them is on a study-day set", () => {
    const used = EXAM_FORMS.flatMap((f) => f.pbqIds);
    expect(new Set(used).size).toBe(used.length);
    expect(used).toHaveLength(15);
    const onSets = new Set(PBQ_SETS.flatMap((x) => x.pbqIds));
    expect(used.filter((id) => onSets.has(id))).toEqual([]);
    expect([...EXAM_FORM_OF_PBQ.keys()].sort()).toEqual([...used].sort());
  });

  it("holds the exam PBQs back from practice until their exam has been sat", () => {
    let s = initialState(t0);
    const before = practicePbqs(PBQS, EXAM_FORM_OF_PBQ, s.pbqs).map((p) => p.id);
    expect(before).toHaveLength(PBQS.length - 15);
    expect(before.some((id) => EXAM_FORM_OF_PBQ.has(id))).toBe(false);
    // Starting the exam does not release them; submitting it does, for that exam only.
    s = startExam(s, { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    expect(practicePbqs(PBQS, EXAM_FORM_OF_PBQ, s.pbqs)).toHaveLength(PBQS.length - 15);
    s = submitExam(s, at(60));
    const after = practicePbqs(PBQS, EXAM_FORM_OF_PBQ, s.pbqs).map((p) => p.id);
    expect(after).toHaveLength(PBQS.length - 12);
    expect(mock1.pbqIds.every((id) => after.includes(id))).toBe(true);
    // A PBQ that already has an attempt from before it was held back stays where the learner left it.
    const early = startPbq(initialState(t0), { pbqId: "pbq-1-005", mode: "guided", id: "g1" }, t0);
    expect(practicePbqs(PBQS, EXAM_FORM_OF_PBQ, early.pbqs).map((p) => p.id)).toContain("pbq-1-005");
  });

  it("starts with the form's PBQs first, each as an untouched task", () => {
    const a = openExam(startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0))!;
    expect(a.pbqIds).toEqual(mock1.pbqIds);
    expect(a.index).toBe(0);
    for (const pbqId of a.pbqIds) {
      const pbq = PBQ_BY_ID.get(pbqId)!;
      expect(a.pbqResponses[pbqId]).toEqual(Object.fromEntries(pbq.parts.map((part) => [part.id, initialResponse(pbq.id, part)])));
    }
    expect(examUntouched(a)).toBe(true);
    expect(scoreExamPbqs(a, PBQ_BY_ID).lines.map((l) => l.partsAnswered)).toEqual([0, 0, 0]);
  });

  it("saves only what a part offers, and an exam with PBQ work in it can no longer be cancelled", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    const pbq = PBQ_BY_ID.get(mock1.pbqIds[0])!;
    const select = pbq.parts.find((part) => part.kind === "select")!;
    if (select.kind !== "select") throw new Error("expected a select part");
    const real = select.items[0].id;
    // A response of the wrong kind, or for a part or PBQ that does not exist, changes nothing.
    expect(answerExamPbq(s, { pbqId: pbq.id, partId: select.id, response: { kind: "match", map: {} } }, at(1))).toBe(s);
    expect(answerExamPbq(s, { pbqId: pbq.id, partId: "no-such-part", response: { kind: "select", picked: [real] } }, at(1))).toBe(s);
    expect(answerExamPbq(s, { pbqId: "pbq-9-999", partId: select.id, response: { kind: "select", picked: [real] } }, at(1))).toBe(s);
    // A PBQ that belongs to another exam cannot be answered in this one.
    const other = PBQ_BY_ID.get(EXAM_FORM_BY_ID.get("mock-2")!.pbqIds[0])!;
    expect(answerExamPbq(s, { pbqId: other.id, partId: other.parts[0].id, response: modelResponses(other)[other.parts[0].id] }, at(1))).toBe(s);
    expect(cancelExam(s, at(1)).exams).toHaveLength(0);

    s = answerExamPbq(s, { pbqId: pbq.id, partId: select.id, response: { kind: "select", picked: [real, "not-an-item"] } }, at(2));
    expect(openExam(s)!.pbqResponses[pbq.id][select.id]).toEqual({ kind: "select", picked: [real] });
    expect(examUntouched(openExam(s)!)).toBe(false);
    expect(cancelExam(s, at(3)).exams).toHaveLength(1);
    expect(openExam(s)!.answers).toEqual({});
  });

  it("records each PBQ as an exam-mode attempt on submission and keeps the two results apart", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = answerPbqs(s, (i) => i < 2, at(5)); // full marks on two, the third untouched
    s = goToExamQuestion(s, 1, at(8));
    s = goToExamQuestion(s, 3, at(20)); // the first question
    s = submitExam(answerAll(s, (i) => i < 80, at(60)), at(80));

    const exam = s.exams[0];
    const section = scoreExamPbqs(exam, PBQ_BY_ID);
    expect(section.lines.map((l) => l.result.fraction)).toEqual([1, 1, 0]);
    expect(section.ms).toBe(20 * 60_000);
    // The question result is exactly what it would be without the section.
    expect(examSittings(s)[0]).toMatchObject({ total: 90, correct: 80 });
    expect(s.attempts).toHaveLength(90);

    expect(s.pbqs.map((x) => x.id)).toEqual(mock1.pbqIds.map((id) => examPbqAttemptId("x1", id)));
    for (const x of s.pbqs) {
      expect(x).toMatchObject({ mode: "exam", hints: [], checks: 0, startedAt: t0.toISOString(), submittedAt: at(80).toISOString() });
      expect(x.responses).toEqual(exam.pbqResponses[x.pbqId]);
      expect(x.activeMs).toBe(exam.timeMs[x.pbqId] ?? 0);
    }
    expect(s.pbqs.map((x) => x.activeMs)).toEqual([8 * 60_000, 12 * 60_000, 0]);
    // All three are first exam-mode attempts, the untouched one standing as a zero.
    const outcomes = pbqResults(s);
    expect(unseenExamOutcomes(outcomes).map((o) => o.fraction)).toEqual([1, 1, 0]);
    expect(pbqReadiness(s)).toMatchObject({ counted: 3, averagePct: 67, verdict: "not-met" });
    // Objective mastery counts them like any other exam-mode PBQ, and the mock exam benchmark still reads the questions only.
    const second = PBQ_BY_ID.get(mock1.pbqIds[1])!;
    expect(masteryAll(s, at(81)).find((m) => m.objectiveId === second.objectiveIds[0])?.pbq).toMatchObject({ count: 1, averagePct: 100 });
    expect(mockExamBenchmark(s)).toMatchObject({ verdict: "no-data", reached: 1 });
  });

  it("a retake's PBQs are repeat attempts, and one practised first is not a first attempt in the exam", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = submitExam(answerPbqs(s, () => true, at(10)), at(60));
    s = startExam(s, { formId: "mock-1", mode: "realistic", id: "x2" }, at(200));
    s = submitExam(answerPbqs(s, () => true, at(210)), at(260));
    expect(s.pbqs).toHaveLength(6);
    expect(pbqResults(s).map((o) => o.first)).toEqual([true, true, true, false, false, false]);
    expect(pbqReadiness(s).counted).toBe(3);

    // A PBQ submitted on its own before the exam (from before it was held back) is no longer unseen there.
    let early = startPbq(initialState(t0), { pbqId: mock1.pbqIds[0], mode: "guided", id: "g1" }, t0);
    early = submitPbq(early, "g1", 1000, at(1));
    early = startExam(early, { formId: "mock-1", mode: "realistic", id: "x3" }, at(10));
    early = submitExam(answerPbqs(early, () => true, at(20)), at(60));
    expect(unseenExamOutcomes(pbqResults(early)).map((o) => o.pbqId)).toEqual(mock1.pbqIds.slice(1));
  });

  it("three first sittings give enough exam-mode PBQs to reach the PBQ benchmark", () => {
    let s = initialState(t0);
    ["mock-1", "mock-2", "mock-3"].forEach((formId, n) => {
      s = startExam(s, { formId, mode: "realistic", id: `x${n}` }, at(n * 1000));
      s = submitExam(answerPbqs(s, () => true, at(n * 1000 + 10)), at(n * 1000 + 60));
    });
    expect(pbqReadiness(s)).toMatchObject({ counted: 9, averagePct: 100, verdict: "met" });
    // No question was answered, so the mock exam benchmark is not met by PBQ results.
    expect(mockExamBenchmark(s).reached).toBe(0);
  });

  it("submits the PBQ work as it stands when the clock runs out", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = answerPbqs(s, (i) => i === 0, at(5));
    const late = answerPbqs(s, (i) => i === 1, at(91)); // too late: nothing is saved
    expect(late).toBe(s);
    s = submitExam(s, at(95));
    expect(s.exams[0].expired).toBe(true);
    expect(scoreExamPbqs(s.exams[0], PBQ_BY_ID).lines.map((l) => l.result.fraction)).toEqual([1, 0, 0]);
    expect(s.pbqs.every((x) => x.submittedAt === at(90).toISOString())).toBe(true);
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
        new Request("http://localhost:3000/api/tutor", {
          method: "POST",
          // A browser always names the host; the route answers only a localhost one (lib/ai/origin.ts).
          headers: { "Content-Type": "application/json", Host: "localhost:3000" },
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
    s = answerPbqs(s, (i) => i === 0, at(4));
    s = toggleExamFlag(s, mock1.pbqIds[0], at(4));
    const back = importState(exportState(s, at(5)));
    expect(back.exams).toEqual(s.exams);
    expect(openExam(back)!.answers[first]).toEqual(["a"]);
    expect(openExam(back)!.flagged).toEqual([first, mock1.pbqIds[0]]);
    expect(scoreExamPbqs(openExam(back)!, PBQ_BY_ID).lines.map((l) => l.partsAnswered > 0)).toEqual([true, false, false]);
  });

  it("migrates a version 4 progress file: sittings from before the PBQ section have none", () => {
    let s = startExam(initialState(t0), { formId: "mock-1", mode: "realistic", id: "x1" }, t0);
    s = submitExam(answerAll(s, (i) => i < 80, at(40)), at(80));
    // What version 4 stored: the same sitting with no PBQ fields, and no PBQ attempts from it.
    const v4 = JSON.parse(JSON.stringify({ ...s, schemaVersion: 4, pbqs: [] })) as { exams: Record<string, unknown>[] };
    for (const x of v4.exams) {
      delete x.pbqIds;
      delete x.pbqResponses;
    }
    const back = parseStoredState(v4);
    expect(back.schemaVersion).toBe(SCHEMA_VERSION);
    expect(back.exams[0]).toMatchObject({ id: "x1", pbqIds: [], pbqResponses: {} });
    expect(scoreExamPbqs(back.exams[0], PBQ_BY_ID).lines).toEqual([]);
    expect(examSittings(back)[0]).toMatchObject({ total: 90, correct: 80, firstSitting: true });
    // The form's PBQs were never shown in that sitting, so they are still held back.
    expect(practicePbqs(PBQS, EXAM_FORM_OF_PBQ, back.pbqs)).toHaveLength(PBQS.length - 15);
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
