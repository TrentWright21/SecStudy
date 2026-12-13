import { describe, expect, it } from "vitest";
import {
  BLUEPRINT,
  CURRICULUM,
  FLASHCARDS,
  LABS,
  LESSONS,
  LESSON_BY_ID,
  PBQS,
  PREREQUISITES,
  QUESTIONS,
  QUESTION_BY_ID,
  isPrerequisite,
  prerequisiteOf,
  topicColor,
  topicLabel,
  topicTitle,
} from "@/lib/content";
import { retrieve } from "@/lib/retrieval/context";
import { completeLesson, introduceCards, recordAttempt, startSession } from "@/lib/state/actions";
import { blockQuestions, curriculumCoverage, firstAttemptSuccess, masteryAll, masteryByDomain, sprintCardCounts, sprintCardIds } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import type { AppState } from "@/lib/state/types";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent, type ContentBundle } from "@/lib/validation/validate";

/**
 * Prerequisite content (Day 3's networking refresher) is taught by the course
 * but is on no exam objective. These tests pin both halves: it is there and
 * works like any lesson, and it reaches nothing that measures the exam.
 */
const t0 = new Date("2027-01-05T14:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const LESSON_ID = "les-0-1-networking-foundations";
const lesson = LESSON_BY_ID.get(LESSON_ID)!;
const preQuestions = QUESTIONS.filter((q) => isPrerequisite(q.objectiveId));
const preCards = FLASHCARDS.filter((f) => isPrerequisite(f.objectiveId));
const day3 = CURRICULUM.find((d) => d.day === 3)!;

/** Answer every prerequisite question, half of them wrong. */
function answerPrerequisites(s: AppState): AppState {
  preQuestions.forEach((q, i) => {
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    s = recordAttempt(s, { questionId: q.id, selected: i % 2 ? q.correct : [wrong], context: "quiz", ms: 20_000 }, at(i)).state;
  });
  return s;
}

describe("the prerequisite lesson", () => {
  it("is Day 3's lesson, filed under a prerequisite topic and no exam objective", () => {
    expect(day3.lessonIds).toEqual([LESSON_ID]);
    expect(day3.objectiveIds).toEqual([]);
    expect(lesson.objectiveIds).toEqual(["0.1"]);
    expect(prerequisiteOf(lesson)?.title).toBe("Networking foundations");
    expect(LESSONS.filter((l) => prerequisiteOf(l)).map((l) => l.id)).toEqual([LESSON_ID]);
    expect(BLUEPRINT.objectives.some((o) => isPrerequisite(o.id))).toBe(false);
  });

  it("has the usual set of questions and cards, including port cards", () => {
    expect(preQuestions).toHaveLength(12);
    expect(preQuestions.every((q) => q.lessonId === LESSON_ID && q.domain === "0")).toBe(true);
    expect(preQuestions.map((q) => q.pool).sort()).toEqual([...Array(6).fill("lesson-check"), ...Array(6).fill("practice")]);
    expect(lesson.checks.map((c) => c.questionId)).toEqual(preQuestions.filter((q) => q.pool === "lesson-check").map((q) => q.id));
    expect(preCards.length).toBeGreaterThanOrEqual(15);
    expect(preCards.every((f) => f.lessonId === LESSON_ID)).toBe(true);
    expect(preCards.filter((f) => f.kind === "port").length).toBeGreaterThanOrEqual(5);
  });

  it("serves its knowledge check on Day 3", () => {
    const s = startSession(initialState(t0), 3, t0);
    const check = day3.blocks.findIndex((b) => b.kind === "check");
    expect(blockQuestions(s, day3, check, at(1))).toEqual({ kind: "lesson-check", questionIds: lesson.checks.map((c) => c.questionId) });
  });

  it("is never written as a numbered objective", () => {
    expect(topicLabel("0.1", "Obj. ")).toBe("Prerequisite");
    expect(topicLabel("4.1", "Obj. ")).toBe("Obj. 4.1");
    expect(topicTitle("0.1")).toBe("Networking foundations");
    expect(topicTitle("1.1")).toBe(BLUEPRINT.objectives[0].title);
    expect(topicColor("0.1")).toBeUndefined();
    expect(topicColor("2.3")).toBe(BLUEPRINT.domains[1].color);
  });

  it("tells the tutor that the topic is not an exam objective", () => {
    const ctx = retrieve({ message: "why does a router change the MAC address?", lessonId: LESSON_ID });
    expect(ctx.text).toContain("[Prerequisite topic] Networking foundations. Not an SY0-801 exam objective.");
    expect(ctx.text).not.toContain("[Objective 0.1]");
  });
});

describe("what prerequisite content is kept out of", () => {
  it("changes no objective's mastery, no domain's mastery and no readiness benchmark", () => {
    const before = initialState(t0);
    const after = answerPrerequisites(completeLesson(before, LESSON_ID, 20 * 60_000, t0));
    expect(after.attempts).toHaveLength(12);
    expect(after.attempts.every((a) => a.objectiveId === "0.1")).toBe(true);
    expect(masteryAll(after, at(60))).toEqual(masteryAll(before, at(60)));
    expect(masteryByDomain(masteryAll(after, at(60)))).toEqual(masteryByDomain(masteryAll(before, at(60))));
    expect(firstAttemptSuccess(after)).toEqual({ n: 0, accuracy: null });
  });

  it("counts first attempts at exam-objective questions only", () => {
    let s = answerPrerequisites(initialState(t0));
    const q = QUESTIONS.find((x) => x.pool === "practice" && !isPrerequisite(x.objectiveId))!;
    s = recordAttempt(s, { questionId: q.id, selected: q.correct, context: "quiz", ms: 20_000 }, at(30)).state;
    expect(firstAttemptSuccess(s)).toEqual({ n: 1, accuracy: 1 });
  });

  it("is served by no block of any other day, with or without a history of prerequisite answers", () => {
    for (const history of [initialState(t0), answerPrerequisites(initialState(t0))]) {
      const served: number[] = [];
      for (const d of CURRICULUM) {
        const s = startSession(history, d.day, at(100));
        d.blocks.forEach((_, i) => {
          const set = blockQuestions(s, d, i, at(101));
          if (set?.questionIds.some((id) => isPrerequisite(QUESTION_BY_ID.get(id)!.objectiveId))) served.push(d.day);
        });
      }
      expect(served).toEqual([3]);
    }
  });

  it("is in no mock exam, diagnostic, PBQ, lab or curriculum day's objectives", () => {
    expect(preQuestions.some((q) => q.pool === "mock" || q.pool === "diagnostic")).toBe(false);
    expect(PBQS.some((p) => p.objectiveIds.some(isPrerequisite))).toBe(false);
    expect(LABS.some((l) => l.objectiveIds.some(isPrerequisite) || l.lessonId === LESSON_ID)).toBe(false);
    expect(CURRICULUM.some((d) => [...d.objectiveIds, ...d.reviewObjectiveIds, ...d.subtopicIds].some(isPrerequisite))).toBe(false);
  });

  it("adds nothing to objective coverage, and is counted apart by the validator", () => {
    const report = validateContent(currentBundle());
    expect(report.errors).toEqual([]);
    expect(report.coverage.map((c) => c.objectiveId)).toEqual(BLUEPRINT.objectives.map((o) => o.id));
    expect(report.prerequisite).toEqual({ topics: PREREQUISITES.length, lessons: 1, questions: 12, flashcards: preCards.length });
    expect(report.counts.lessons).toBe(LESSONS.length - 1);
    expect(report.counts.flashcards).toBe(FLASHCARDS.length - preCards.length);
    expect(report.counts.questions + report.counts.mockQuestions).toBe(QUESTIONS.length - 12);
    const cov = curriculumCoverage();
    expect(cov.covered).toBe(cov.total);
  });

  it("puts its cards in the deck like any others, so the port cards reach the final sprint", () => {
    const fresh = initialState(t0);
    const s = introduceCards(fresh, preCards.map((f) => f.id), t0);
    const ports = preCards.filter((f) => f.kind === "port").map((f) => f.id);
    expect(sprintCardCounts(s).inDeck - sprintCardCounts(fresh).inDeck).toBe(preCards.filter((f) => ["acronym", "port", "formula"].includes(f.kind)).length);
    expect(sprintCardIds(s, at(60 * 24 * 30))).toEqual(expect.arrayContaining(ports));
  });
});

describe("validator rules for prerequisite content", () => {
  const base = currentBundle();
  const errorsOf = (change: (b: ContentBundle) => ContentBundle) => validateContent(change(structuredClone(base))).errors;
  const q0 = preQuestions[0];

  it("rejects a prerequisite question in the diagnostic or a mock exam pool", () => {
    for (const pool of ["diagnostic", "mock"] as const) {
      const errors = errorsOf((b) => ({ ...b, questions: b.questions.map((q) => (q.id === q0.id ? { ...q, pool } : q)) }));
      expect(errors).toContain(`question ${q0.id}: a prerequisite question cannot be in the ${pool} pool`);
    }
  });

  it("rejects a lesson that mixes a prerequisite topic with an exam objective", () => {
    const errors = errorsOf((b) => ({ ...b, lessons: b.lessons.map((l) => (l.id === LESSON_ID ? { ...l, objectiveIds: ["0.1", "2.4"] } : l)) }));
    expect(errors).toContain(`lesson ${LESSON_ID}: mixes prerequisite topics with exam objectives`);
  });

  it("rejects a question or card that ties an exam objective to the prerequisite lesson, or the reverse", () => {
    const other = QUESTIONS.find((q) => q.objectiveId === "1.1")!;
    expect(errorsOf((b) => ({ ...b, questions: b.questions.map((q) => (q.id === other.id ? { ...q, lessonId: LESSON_ID } : q)) }))).toContain(
      `question ${other.id}: links to prerequisite lesson ${LESSON_ID} but is filed under exam objective 1.1`,
    );
    expect(errorsOf((b) => ({ ...b, questions: b.questions.map((q) => (q.id === q0.id ? { ...q, lessonId: "les-1-1-cia-aaa" } : q)) }))).toContain(
      `question ${q0.id}: prerequisite question links to les-1-1-cia-aaa, which is not a prerequisite lesson`,
    );
    const card = preCards[0];
    expect(errorsOf((b) => ({ ...b, flashcards: b.flashcards.map((f) => (f.id === card.id ? { ...f, lessonId: "les-1-1-cia-aaa" } : f)) }))).toContain(
      `flashcard ${card.id}: a prerequisite card belongs to a prerequisite lesson, and no other card does`,
    );
  });

  it("rejects a prerequisite topic as the objective of a day, a PBQ or a lab", () => {
    expect(errorsOf((b) => ({ ...b, curriculum: b.curriculum.map((d) => (d.day === 3 ? { ...d, objectiveIds: ["0.1"] } : d)) })).some((e) => e.startsWith("day 3: objectiveIds.0"))).toBe(true);
    const pbq = PBQS[0];
    expect(errorsOf((b) => ({ ...b, pbqs: b.pbqs!.map((p) => (p.id === pbq.id ? { ...p, objectiveIds: ["0.1"] } : p)) })).some((e) => e.startsWith(`pbq ${pbq.id}:`))).toBe(true);
    const lab = LABS[0];
    expect(errorsOf((b) => ({ ...b, labs: b.labs!.map((l) => (l.id === lab.id ? { ...l, objectiveIds: ["0.1"] } : l)) })).some((e) => e.startsWith(`lab ${lab.id}:`))).toBe(true);
  });

  it("treats prerequisite ids as unknown when the bundle declares no prerequisite topics", () => {
    const errors = errorsOf((b) => ({ ...b, prerequisites: undefined }));
    expect(errors).toContain(`lesson ${LESSON_ID}: unknown objective 0.1`);
    expect(errors).toContain(`question ${q0.id}: unknown objective 0.1`);
  });
});
