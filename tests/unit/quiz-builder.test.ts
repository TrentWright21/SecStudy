import { describe, expect, it } from "vitest";
import { BLUEPRINT, QUESTIONS, QUESTION_BY_ID, isPrerequisite } from "@/lib/content";
import {
  ALL_SCOPE,
  CUSTOM_MINUTES,
  DEFAULT_FILTER,
  PRACTICE_BANK,
  PREREQUISITE_SCOPE,
  QUIZ_SIZE,
  WEAK_SCOPE,
  clampMinutes,
  clampQuizSize,
  drawQuiz,
  examPaceMs,
  filterFromQuery,
  matchingQuestions,
  quizHistory,
  quizLimitMs,
  scopeObjectiveIds,
  type QuizFilter,
} from "@/lib/quiz/builder";
import { recordAttempt, toggleQuestionBookmark } from "@/lib/state/actions";
import { weakAreas } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import type { AppState } from "@/lib/state/types";
import { exportState, importState } from "@/lib/storage/migrate";

const t0 = new Date("2027-01-04T15:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const filter = (f: Partial<QuizFilter>): QuizFilter => ({ ...DEFAULT_FILTER, ...f });
const empty = quizHistory(initialState(t0), []);
const examBank = PRACTICE_BANK.filter((q) => !isPrerequisite(q.objectiveId));
const wrongOf = (id: string) => {
  const q = QUESTION_BY_ID.get(id)!;
  return [q.choices.find((c) => !q.correct.includes(c.id))!.id];
};
const answer = (s: AppState, id: string, right: boolean, when: Date, context: "quiz" | "diagnostic" = "quiz") =>
  recordAttempt(s, { questionId: id, selected: right ? QUESTION_BY_ID.get(id)!.correct : wrongOf(id), context, ms: 1000 }, when).state;

describe("the practice bank", () => {
  it("holds the practice and lesson-check questions and none of the diagnostic or mock exam questions", () => {
    expect(PRACTICE_BANK.length).toBeGreaterThanOrEqual(500);
    expect(PRACTICE_BANK.every((q) => q.pool === "practice" || q.pool === "lesson-check")).toBe(true);
    expect(PRACTICE_BANK.length).toBe(QUESTIONS.filter((q) => q.pool !== "diagnostic" && q.pool !== "mock").length);
  });
});

describe("which questions match", () => {
  it("serves the five exam domains under All domains and the prerequisite questions only under their own scope", () => {
    const all = matchingQuestions(DEFAULT_FILTER, empty);
    expect(all).toHaveLength(examBank.length);
    expect(all.some((q) => isPrerequisite(q.objectiveId))).toBe(false);
    const pre = matchingQuestions(filter({ scope: PREREQUISITE_SCOPE }), empty);
    expect(pre.length).toBeGreaterThan(0);
    expect(pre.every((q) => isPrerequisite(q.objectiveId))).toBe(true);
    expect(all.length + pre.length).toBe(PRACTICE_BANK.length);
  });

  it("narrows by domain, objective and difficulty together", () => {
    const d2 = matchingQuestions(filter({ scope: "2" }), empty);
    expect(d2.length).toBeGreaterThan(0);
    expect(d2.every((q) => q.domain === "2")).toBe(true);
    const o = matchingQuestions(filter({ scope: "2", objective: "2.5" }), empty);
    expect(o.length).toBeGreaterThan(0);
    expect(o.every((q) => q.objectiveId === "2.5")).toBe(true);
    const hard = matchingQuestions(filter({ scope: "2", objective: "2.5", difficulty: "advanced" }), empty);
    expect(hard.every((q) => q.objectiveId === "2.5" && q.difficulty === "advanced")).toBe(true);
    expect(hard.length).toBeLessThan(o.length);
    // An objective outside the scope matches nothing.
    expect(matchingQuestions(filter({ scope: "1", objective: "2.5" }), empty)).toEqual([]);
  });

  it("knows a question as unseen until it is answered anywhere, and as missed by its latest answer only", () => {
    const [a, b, c] = examBank.map((q) => q.id);
    let s = answer(initialState(t0), a, false, at(1));
    s = answer(s, b, true, at(2));
    let h = quizHistory(s, []);
    const unseen = matchingQuestions(filter({ show: "unseen" }), h).map((q) => q.id);
    expect(unseen).toHaveLength(examBank.length - 2);
    expect(unseen).toContain(c);
    expect(unseen).not.toContain(a);
    expect(matchingQuestions(filter({ show: "missed" }), h).map((q) => q.id)).toEqual([a]);
    // Answered right later: no longer missed. Answered wrong later: missed.
    s = answer(answer(s, a, true, at(3)), b, false, at(4));
    h = quizHistory(s, []);
    expect(matchingQuestions(filter({ show: "missed" }), h).map((q) => q.id)).toEqual([b]);
  });

  it("serves bookmarked questions, and a bookmark toggles off again", () => {
    const [a, b] = examBank.map((q) => q.id);
    let s = toggleQuestionBookmark(toggleQuestionBookmark(initialState(t0), b, at(1)), a, at(2));
    expect(s.bookmarks.questions).toEqual([b, a]);
    expect(matchingQuestions(filter({ show: "bookmarked" }), quizHistory(s, [])).map((q) => q.id).sort()).toEqual([a, b].sort());
    s = toggleQuestionBookmark(s, b, at(3));
    expect(s.bookmarks.questions).toEqual([a]);
    expect(matchingQuestions(filter({ show: "bookmarked" }), quizHistory(s, [])).map((q) => q.id)).toEqual([a]);
    // A question that does not exist cannot be bookmarked, and bookmarks survive export and import.
    expect(toggleQuestionBookmark(s, "q-none", at(4))).toBe(s);
    expect(importState(exportState(s, at(5))).bookmarks.questions).toEqual([a]);
  });

  it("serves the weak-topic scope from the Weak Areas list, and nothing when the list is empty", () => {
    expect(weakAreas(initialState(t0), t0)).toEqual([]);
    expect(matchingQuestions(filter({ scope: WEAK_SCOPE }), empty)).toEqual([]);
    // Six wrong answers on objective 2.5 put it on the list.
    let s = initialState(t0);
    for (const q of examBank.filter((x) => x.objectiveId === "2.5").slice(0, 6)) s = answer(s, q.id, false, at(1));
    const weak = weakAreas(s, at(10));
    expect(weak.map((w) => w.m.objectiveId)).toEqual(["2.5"]);
    expect(weak[0].weight).toBe(BLUEPRINT.domains.find((d) => d.id === "2")!.weight);
    const h = quizHistory(s, weak.map((w) => w.m.objectiveId));
    const got = matchingQuestions(filter({ scope: WEAK_SCOPE }), h);
    expect(got.length).toBe(examBank.filter((q) => q.objectiveId === "2.5").length);
    expect(matchingQuestions(filter({ scope: WEAK_SCOPE, show: "missed" }), h)).toHaveLength(6);
    expect(scopeObjectiveIds(WEAK_SCOPE, h)).toEqual(["2.5"]);
  });

  it("puts an objective on the Weak Areas list for a wrong diagnostic answer before it has other evidence, heaviest gap first", () => {
    const diag = QUESTIONS.filter((q) => q.pool === "diagnostic");
    const d1 = diag.find((q) => q.domain === "1")!;
    const d4 = diag.find((q) => q.domain === "4")!;
    let s = answer(initialState(t0), d1.id, false, at(1), "diagnostic");
    s = answer(s, d4.id, false, at(2), "diagnostic");
    const weak = weakAreas(s, at(3));
    expect(weak.map((w) => w.m.objectiveId)).toEqual([d4.objectiveId, d1.objectiveId]);
    expect(weak[0].diag).toEqual({ n: 1, wrong: 1 });
    expect(weak[0].priority).toBeGreaterThan(weak[1].priority);
  });

  it("lists the objectives each scope offers", () => {
    expect(scopeObjectiveIds(ALL_SCOPE, empty)).toHaveLength(27);
    expect(scopeObjectiveIds("3", empty)).toEqual(["3.1", "3.2", "3.3", "3.4"]);
    expect(scopeObjectiveIds(PREREQUISITE_SCOPE, empty)).toEqual(["0.1"]);
    expect(scopeObjectiveIds(WEAK_SCOPE, empty)).toEqual([]);
  });
});

describe("drawing a quiz", () => {
  const pool = examBank.slice(0, 30);

  it("draws the number asked for, without repeats, from the matching questions only", () => {
    const ids = drawQuiz(pool, 10);
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
    expect(ids.every((id) => pool.some((q) => q.id === id))).toBe(true);
  });

  it("draws every matching question when there are fewer than asked for, and keeps the size within its limits", () => {
    expect(drawQuiz(pool.slice(0, 4), 10).sort()).toEqual(pool.slice(0, 4).map((q) => q.id).sort());
    expect(drawQuiz(examBank, 500)).toHaveLength(QUIZ_SIZE.max);
    expect(drawQuiz(pool, 0)).toHaveLength(QUIZ_SIZE.min);
    expect(drawQuiz([], 10)).toEqual([]);
    expect([clampQuizSize(Number.NaN), clampQuizSize(7.4), clampQuizSize(-3), clampQuizSize(1000)]).toEqual([QUIZ_SIZE.default, 7, QUIZ_SIZE.min, QUIZ_SIZE.max]);
  });

  it("is random in order, and the same for the same random numbers", () => {
    const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    expect(drawQuiz(pool, 10, seeded(7))).toEqual(drawQuiz(pool, 10, seeded(7)));
    expect(drawQuiz(pool, 10, seeded(7))).not.toEqual(drawQuiz(pool, 10, seeded(8)));
    expect(drawQuiz(pool, 30, seeded(7))).not.toEqual(pool.map((q) => q.id));
  });
});

describe("a timed quiz", () => {
  it("takes the exam's average pace from the official blueprint", () => {
    expect(examPaceMs()).toBe((BLUEPRINT.durationMinutes * 60_000) / BLUEPRINT.maxQuestions);
    expect(quizLimitMs("pace", 10)).toBe(Math.round(examPaceMs() * 10));
    expect(quizLimitMs("pace", BLUEPRINT.maxQuestions)).toBe(BLUEPRINT.durationMinutes * 60_000);
  });

  it("has no limit when untimed or empty, and keeps a custom limit within its bounds", () => {
    expect(quizLimitMs("none", 10)).toBeNull();
    expect(quizLimitMs("pace", 0)).toBeNull();
    expect(quizLimitMs("custom", 10, 25)).toBe(25 * 60_000);
    expect(quizLimitMs("custom", 10)).toBe(CUSTOM_MINUTES.default * 60_000);
    expect(quizLimitMs("custom", 10, 0)).toBe(CUSTOM_MINUTES.min * 60_000);
    expect(quizLimitMs("custom", 10, 9999)).toBe(CUSTOM_MINUTES.max * 60_000);
    expect(clampMinutes(Number.NaN)).toBe(CUSTOM_MINUTES.default);
  });
});

describe("a link into the bank", () => {
  const query = (o: Record<string, string>) => (k: string) => o[k] ?? null;

  it("sets the filters it names and ignores what names nothing real", () => {
    expect(filterFromQuery(query({}))).toEqual(DEFAULT_FILTER);
    expect(filterFromQuery(query({ objective: "2.5" }))).toEqual(filter({ scope: "2", objective: "2.5" }));
    expect(filterFromQuery(query({ objective: "0.1" }))).toEqual(filter({ scope: PREREQUISITE_SCOPE, objective: "0.1" }));
    expect(filterFromQuery(query({ scope: "weak", show: "missed", difficulty: "exam" }))).toEqual(filter({ scope: WEAK_SCOPE, show: "missed", difficulty: "exam" }));
    expect(filterFromQuery(query({ scope: "weak", objective: "4.1" }))).toEqual(filter({ scope: WEAK_SCOPE, objective: "4.1" }));
    expect(filterFromQuery(query({ scope: "9", objective: "9.9", show: "everything", difficulty: "impossible" }))).toEqual(DEFAULT_FILTER);
  });
});
