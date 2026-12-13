import { describe, expect, it } from "vitest";
import { CURRICULUM, LESSON_BY_ID, QUESTIONS, QUESTION_BY_ID } from "@/lib/content";
import type { Question } from "@/lib/content/schemas";
import { computeMastery } from "@/lib/mastery/mastery";
import { REVIEW_QUESTIONS_EACH, REVIEW_TOPICS, dailyReview, type DailyReviewInput, type WeakTopic } from "@/lib/scheduling/daily-review";
import { completeSession, recordAttempt, startSession } from "@/lib/state/actions";
import { dailyReviewFor, masteryAll } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import type { AppState, QuestionAttempt } from "@/lib/state/types";
import { currentBundle } from "@/lib/validation/bundle";
import { validateContent } from "@/lib/validation/validate";

// ---------------------------------------------------------------------------
// The rule itself, on a small made-up bank: three topics, two lessons taught.

const NOW = "2027-03-20T18:00:00.000Z";
const daysAgo = (n: number, extraMinutes = 0) => new Date(Date.parse(NOW) - n * 86_400_000 + extraMinutes * 60_000).toISOString();

const q = (id: string, objectiveId: string, lessonId: string, pool: Question["pool"] = "practice") => ({ id, objectiveId, lessonId, pool }) as Question;
const BANK: Question[] = [
  // Topic 1.1, lesson A (taught on Day 4).
  q("a1", "1.1", "les-a"), q("a2", "1.1", "les-a"), q("a3", "1.1", "les-a", "lesson-check"), q("a4", "1.1", "les-a"),
  // Topic 1.2, lesson B (taught on Day 6).
  q("b1", "1.2", "les-b"), q("b2", "1.2", "les-b", "lesson-check"), q("b3", "1.2", "les-b"),
  // Topic 1.3: lesson C is taught, lesson D is not.
  q("c1", "1.3", "les-c"), q("c2", "1.3", "les-c"), q("d1", "1.3", "les-d"),
  // Pools that are never reviewed here.
  q("x1", "1.1", "les-a", "diagnostic"), q("x2", "1.1", "les-a", "mock"),
  // Prerequisite questions from Day 3.
  q("p1", "0.1", "les-p"), q("p2", "0.1", "les-p"),
];
const TAUGHT = new Map([
  ["les-a", { day: 4, daysAgo: 6 }],
  ["les-b", { day: 6, daysAgo: 4 }],
  ["les-c", { day: 7, daysAgo: 3 }],
  ["les-p", { day: 3, daysAgo: 7 }],
]);

const answer = (questionId: string, correct: boolean, at: string, context: QuestionAttempt["context"] = "session") =>
  ({ questionId, objectiveId: BANK.find((x) => x.id === questionId)!.objectiveId, correct, at, context }) as QuestionAttempt;

const weak = (objectiveId: string, over: Partial<WeakTopic> = {}): WeakTopic => ({ objectiveId, level: "learning", score: 55, distinctQuestions: 6, slipping: [], ...over });

const review = (over: Partial<DailyReviewInput> = {}) =>
  dailyReview({
    day: 8,
    questions: BANK,
    attempts: [],
    weak: [],
    planned: [],
    taught: TAUGHT,
    prerequisiteIds: ["0.1"],
    daysSince: (iso) => Math.round((Date.parse(NOW) - Date.parse(iso)) / 86_400_000),
    since: NOW,
    ...over,
  });

describe("which topics a day's review takes", () => {
  it("serves nothing when nothing is weak and the plan lists nothing", () => {
    expect(review()).toEqual({ picks: [], questionIds: [] });
  });

  it("serves nothing before any lesson has been taught", () => {
    expect(review({ taught: new Map(), planned: ["1.1"], weak: [weak("1.2")] })).toEqual({ picks: [], questionIds: [] });
  });

  it("takes the plan's topic and says when it was first taught", () => {
    const r = review({ planned: ["1.1"] });
    expect(r.picks).toHaveLength(1);
    expect(r.picks[0]).toMatchObject({ objectiveId: "1.1", why: "planned", reason: "Day 8's plan comes back to it. First taught on Day 4, 6 days ago." });
    expect(r.picks[0].questionIds).toHaveLength(REVIEW_QUESTIONS_EACH);
  });

  it("puts a weak topic first, with its score as the reason, and the plan's topic second", () => {
    const r = review({ weak: [weak("1.2")], planned: ["1.1"], attempts: [answer("b1", false, daysAgo(4))] });
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.2", "weak"], ["1.1", "planned"]]);
    expect(r.picks[0].reason).toBe("Mastery score 55% from 6 different questions, which is Learning: below Proficient. Last practised 4 days ago.");
    // The two topics take turns.
    expect(r.questionIds.map((id) => id[0])).toEqual(["b", "a", "b", "a"]);
  });

  it("puts a slipping topic before a weak one, with the decay rule as its reason", () => {
    const r = review({
      weak: [weak("1.1"), weak("1.2", { level: "review-needed", score: 78, slipping: ["No correct answer in 23 days."] })],
      attempts: [answer("b1", true, daysAgo(23))],
    });
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.2", "slipping"], ["1.1", "weak"]]);
    expect(r.picks[0].reason).toBe("No correct answer in 23 days. Last practised 23 days ago.");
  });

  it("lets weak topics take turns: the one left longest without practice goes first", () => {
    const input = { weak: [weak("1.1"), weak("1.2")], planned: ["1.3"] };
    // 1.1 is the more pressing, but it was practised yesterday and 1.2 five days ago.
    expect(review({ ...input, attempts: [answer("a1", true, daysAgo(1)), answer("b1", true, daysAgo(5))] }).picks.map((p) => p.objectiveId)).toEqual(["1.2", "1.3"]);
    // The other way round, 1.1 takes the turn.
    expect(review({ ...input, attempts: [answer("a1", true, daysAgo(5)), answer("b1", true, daysAgo(1))] }).picks.map((p) => p.objectiveId)).toEqual(["1.1", "1.3"]);
    // Equal rests keep the order given: most pressing first.
    expect(review({ ...input, attempts: [answer("a1", true, daysAgo(2)), answer("b1", true, daysAgo(2))] }).picks.map((p) => p.objectiveId)).toEqual(["1.1", "1.3"]);
    // A diagnostic answer is not practice.
    expect(review({ ...input, attempts: [answer("a1", true, daysAgo(5)), answer("b1", true, daysAgo(9)), answer("x1", true, daysAgo(0), "diagnostic")] }).picks[0].objectiveId).toBe("1.2");
  });

  it("gives a place the plan cannot fill to a second weak topic, and never takes more than two topics", () => {
    const r = review({ weak: [weak("1.1"), weak("1.2"), weak("1.3")], planned: [] });
    expect(r.picks.map((p) => p.objectiveId)).toEqual(["1.1", "1.2"]);
    expect(r.picks).toHaveLength(REVIEW_TOPICS);
  });

  it("takes a topic once when it is both weak and on the plan, and moves down the plan's list", () => {
    const r = review({ weak: [weak("1.1")], planned: ["1.1", "1.2", "1.3"] });
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.1", "weak"], ["1.2", "planned"]]);
  });

  it("says so when a topic is weak only for want of answers, and serves it new questions before old right answers", () => {
    const attempts = [answer("a1", true, daysAgo(3)), answer("a3", false, daysAgo(3))];
    const capped = review({ weak: [weak("1.1", { level: "developing", score: 100, distinctQuestions: 4 })], attempts });
    expect(capped.picks[0].reason).toBe(
      "Only 4 different questions answered on it so far, and 6 are needed before it can count as Proficient, so questions you have not met come first. Score so far: 100%. Last practised 3 days ago.",
    );
    // The miss first, then a question never answered; the old right answer (a1) is left.
    expect(capped.picks[0].questionIds).toEqual(["a3", "a2"]);
    const unscored = review({ weak: [weak("1.1", { level: "introduced", score: null, distinctQuestions: 1 })] });
    expect(unscored.picks[0].reason).toBe("Only 1 different question answered on it so far, and 6 are needed before it can count as Proficient, so questions you have not met come first.");
    // A topic with enough answers and a low score keeps the usual order: what was met before.
    expect(review({ weak: [weak("1.1")], attempts }).picks[0].questionIds).toEqual(["a3", "a1"]);
  });

  it("leaves a topic alone when another block of the day quizzes it, and passes over a topic with nothing to serve", () => {
    expect(review({ weak: [weak("1.1")], planned: ["1.2"], skipObjectiveIds: ["1.1", "1.2"] }).picks).toEqual([]);
    // 2.1 has no question in the bank: the next weak topic takes its turn.
    expect(review({ weak: [weak("2.1"), weak("1.2")] }).picks.map((p) => p.objectiveId)).toEqual(["1.2"]);
  });
});

describe("which questions a topic's review serves", () => {
  it("serves a question missed last time first, then the right answer given longest ago", () => {
    const attempts = [answer("a1", true, daysAgo(6)), answer("a2", false, daysAgo(6, 1)), answer("a3", true, daysAgo(2)), answer("a4", false, daysAgo(5)), answer("a4", true, daysAgo(4))];
    expect(review({ planned: ["1.1"], attempts }).picks[0].questionIds).toEqual(["a2", "a1"]);
    // With the miss put right since, the two oldest right answers are served.
    expect(review({ planned: ["1.1"], attempts: [...attempts, answer("a2", true, daysAgo(1))] }).picks[0].questionIds).toEqual(["a1", "a4"]);
  });

  it("uses a never-answered question only when the topic has nothing else", () => {
    expect(review({ planned: ["1.1"], attempts: [answer("a3", true, daysAgo(3))] }).picks[0].questionIds).toEqual(["a3", "a1"]);
    expect(review({ planned: ["1.1"] }).picks[0].questionIds).toEqual(["a1", "a2"]);
  });

  it("draws only on lessons already taught, and never on the diagnostic or mock exam pools", () => {
    const r = review({ planned: ["1.3", "1.1"], attempts: [answer("x1", false, daysAgo(9), "diagnostic"), answer("x2", false, daysAgo(2), "exam")] });
    expect(r.picks[0].questionIds).toEqual(["c1", "c2"]); // d1 belongs to a lesson not taught yet
    expect(r.questionIds).not.toContain("x1");
    expect(r.questionIds).not.toContain("x2");
  });

  it("does not serve a question again that was answered since the session started", () => {
    const since = daysAgo(0, -30);
    const r = review({ planned: ["1.2"], since, attempts: [answer("b1", false, daysAgo(0, -10)), answer("b2", false, daysAgo(3))] });
    expect(r.picks[0].questionIds).toEqual(["b2", "b3"]);
  });
});

describe("a missed prerequisite question", () => {
  it("comes back one at a time, the oldest miss first, after the topics' questions", () => {
    const attempts = [answer("p1", false, daysAgo(6)), answer("p2", false, daysAgo(7))];
    const r = review({ planned: ["1.1"], attempts });
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.1", "planned"], ["0.1", "prerequisite"]]);
    expect(r.picks[1]).toMatchObject({ questionIds: ["p2"], reason: "You missed this question from Day 3 the last time you answered it. It is prerequisite material and counts toward no score." });
    expect(r.questionIds).toEqual(["a1", "a2", "p2"]);
  });

  it("is served alone when no topic is reviewed, and leaves once it is answered right", () => {
    const missed = [answer("p1", false, daysAgo(6))];
    expect(review({ attempts: missed }).questionIds).toEqual(["p1"]);
    expect(review({ attempts: [...missed, answer("p1", true, daysAgo(1))] }).questionIds).toEqual([]);
  });

  it("is never taken as a weak or planned topic", () => {
    expect(review({ weak: [weak("0.1")], planned: ["0.1"] }).picks).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// The mastery engine names the decay rules that fired.

describe("why a topic is slipping", () => {
  const now = new Date(NOW);
  const attempt = (i: number, correct: boolean, at: string): QuestionAttempt => ({
    id: `at-${i}`,
    questionId: `q-1-1-${String(i).padStart(3, "0")}`,
    objectiveId: "1.1",
    difficulty: "intermediate",
    selected: [],
    correct,
    score: correct ? 1 : 0,
    firstAttempt: true,
    confidence: null,
    context: "quiz",
    at,
    ms: 1000,
  });

  it("lists the decay rules at 'review needed' and nothing at any other level", () => {
    const old = Array.from({ length: 8 }, (_, i) => attempt(i, true, daysAgo(30)));
    const stale = computeMastery({ objectiveId: "1.1", attempts: old, cards: [], reviews: [], lessonStarted: true, now });
    expect(stale.level).toBe("review-needed");
    expect(stale.slipping).toEqual(["No correct answer in 30 days."]);
    expect(stale.reasons).toContain("No correct answer in 30 days.");

    const fresh = computeMastery({ objectiveId: "1.1", attempts: old.map((a) => ({ ...a, at: daysAgo(2) })), cards: [], reviews: [], lessonStarted: true, now });
    expect(fresh.level).toBe("proficient");
    expect(fresh.slipping).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// On the real course: the 60-day plan and the written questions.

const t0 = new Date("2027-01-04T19:00:00Z");
const dayAt = (n: number, minutes = 0) => new Date(t0.getTime() + (n - 1) * 86_400_000 + minutes * 60_000);
const plan = (n: number) => CURRICULUM.find((d) => d.day === n)!;
const TEACHING = CURRICULUM.filter((d) => d.lessonIds.length > 0).map((d) => d.day);

/**
 * Study a day on its own evening: answer its review questions right when `withReview` is set, then its lesson check
 * (`right` says which answers are correct), and finish the day.
 */
function study(s: AppState, n: number, right: (i: number) => boolean = () => true, withReview = false): AppState {
  s = startSession(s, n, dayAt(n));
  if (withReview) {
    for (const id of dailyReviewFor(s, plan(n), dayAt(n))?.questionIds ?? []) s = recordAttempt(s, { questionId: id, selected: QUESTION_BY_ID.get(id)!.correct, context: "session", ms: 20_000 }, dayAt(n, 5)).state;
  }
  const checks = plan(n).lessonIds.flatMap((id) => LESSON_BY_ID.get(id)!.checks.map((c) => c.questionId));
  checks.forEach((id, i) => {
    const question = QUESTION_BY_ID.get(id)!;
    const wrong = question.choices.find((c) => !question.correct.includes(c.id))!.id;
    s = recordAttempt(s, { questionId: id, selected: right(i) ? question.correct : [wrong], context: "session", ms: 30_000 }, dayAt(n, 20 + i)).state;
  });
  return completeSession(s, dayAt(n, 55));
}

describe("the review questions of the 60-day course", () => {
  it("only teaching days get them: review days, exam days and the Day 59 sprint have their own", () => {
    let s = initialState(t0);
    for (const n of TEACHING) s = study(s, n);
    for (const d of CURRICULUM) {
      const r = dailyReviewFor(s, d, dayAt(61));
      if (d.lessonIds.length === 0) expect(r, `day ${d.day}`).toBeNull();
      else expect(r, `day ${d.day}`).not.toBeNull();
    }
  });

  it("Day 4 has nothing to review, and Day 5 reviews Day 4's lesson, never its own", () => {
    let s = initialState(t0);
    expect(dailyReviewFor(s, plan(4), dayAt(4))!.questionIds).toEqual([]);
    s = study(s, 4);
    const r = dailyReviewFor(s, plan(5), dayAt(5))!;
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.1", "planned"]]);
    expect(r.picks[0].reason).toBe("Day 5's plan comes back to it. First taught on Day 4, yesterday.");
    expect(r.questionIds).toHaveLength(2);
    for (const id of r.questionIds) expect(plan(4).lessonIds).toContain(QUESTION_BY_ID.get(id)!.lessonId);
  });

  it("a lesson check that went badly brings its topic back the next day as weak, missed questions first", () => {
    let s = study(initialState(t0), 4, (i) => i === 0);
    const m = masteryAll(s, dayAt(5)).find((x) => x.objectiveId === "1.1")!;
    expect(m.level).toBe("learning");
    const r = dailyReviewFor(s, plan(5), dayAt(5))!;
    expect(r.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.1", "weak"]]);
    expect(r.picks[0].reason).toBe(`Mastery score ${m.score}% from ${m.distinctQuestions} different questions, which is Learning: below Proficient. Last practised yesterday.`);
    const missed = new Set(s.attempts.filter((a) => !a.correct).map((a) => a.questionId));
    for (const id of r.questionIds) expect(missed.has(id)).toBe(true);

    // Answering the review right the next evening counts toward the topic like any other answer.
    s = startSession(s, 5, dayAt(5));
    for (const id of r.questionIds) s = recordAttempt(s, { questionId: id, selected: QUESTION_BY_ID.get(id)!.correct, context: "session", ms: 20_000 }, dayAt(5, 3)).state;
    expect(masteryAll(s, dayAt(5, 10)).find((x) => x.objectiveId === "1.1")!.score).toBeGreaterThan(m.score!);
    // A question answered in this session is not offered again if the block is reopened.
    for (const id of dailyReviewFor(s, plan(5), dayAt(5, 10))!.questionIds) expect(r.questionIds).not.toContain(id);
  });

  it("with every day studied in order and every answer right, each teaching day from Day 5 on reviews earlier topics, and thin topics get their evidence", () => {
    let s = initialState(t0);
    const weakTurns = new Map<string, number>();
    for (const n of TEACHING) {
      const r = dailyReviewFor(s, plan(n), dayAt(n))!;
      if (n >= 5) {
        expect(r.picks.length, `day ${n}`).toBeGreaterThan(0);
        expect(r.picks.length, `day ${n}`).toBeLessThanOrEqual(REVIEW_TOPICS);
        for (const p of r.picks) {
          if (p.why === "planned") expect(plan(n).reviewObjectiveIds, `day ${n}`).toContain(p.objectiveId);
          // No answer is wrong in this record, so a topic can be weak only for want of different questions answered.
          if (p.why === "weak") {
            expect(p.reason, `day ${n}, ${p.objectiveId}`).toMatch(/^Only \d different questions? answered on it so far/);
            weakTurns.set(p.objectiveId, (weakTurns.get(p.objectiveId) ?? 0) + 1);
          }
        }
      }
      // Only questions from lessons of earlier days, from the practice and lesson-check pools, none twice.
      const earlier = new Set(CURRICULUM.filter((d) => d.day < n).flatMap((d) => d.lessonIds));
      for (const id of r.questionIds) {
        const question = QUESTION_BY_ID.get(id)!;
        expect(earlier.has(question.lessonId), `day ${n}, ${id}`).toBe(true);
        expect(["practice", "lesson-check"]).toContain(question.pool);
      }
      expect(new Set(r.questionIds).size).toBe(r.questionIds.length);
      s = study(s, n, () => true, true);
    }
    // Objectives 2.6 and 4.2 have fewer than six check questions in all, so a perfect lesson check still leaves them
    // at Developing. The review serves them new questions, and no topic needs more than two turns to stop being weak.
    expect([...weakTurns.keys()]).toEqual(expect.arrayContaining(["2.6", "4.2"]));
    for (const [objectiveId, turns] of weakTurns) expect(turns, objectiveId).toBeLessThanOrEqual(2);
    // By the end of the teaching days no objective is short of evidence.
    for (const m of masteryAll(s, dayAt(51))) expect(m.distinctQuestions, m.objectiveId).toBeGreaterThanOrEqual(6);
  });

  it("a topic left alone for three weeks comes back as slipping, with the rule that fired", () => {
    let s = initialState(t0);
    for (const n of TEACHING.filter((d) => d <= 30)) s = study(s, n);
    // Objective 1.2 was taught on Day 6 and its last right answer is from that evening.
    const r = dailyReviewFor(s, plan(32), dayAt(32))!;
    const slipping = r.picks.filter((p) => p.why === "slipping");
    expect(slipping).toHaveLength(1);
    expect(slipping[0].reason).toMatch(/^No correct answer in \d+ days\. Last practised \d+ days ago\.$/);
    expect(r.picks[0]).toBe(slipping[0]);
  });

  it("Day 50 leaves domain 5 to its cumulative quiz and reviews another topic", () => {
    let s = initialState(t0);
    for (const n of TEACHING.filter((d) => d < 50)) s = study(s, n);
    const r = dailyReviewFor(s, plan(50), dayAt(50))!;
    expect(r.picks.length).toBeGreaterThan(0);
    for (const p of r.picks) expect(p.objectiveId.startsWith("5.")).toBe(false);
  });

  it("a Day 3 question answered wrong comes back on a later day and changes no mastery score", () => {
    let s = study(initialState(t0), 3, (i) => i !== 2);
    s = study(s, 4);
    const missedId = s.attempts.find((a) => !a.correct)!.questionId;
    const r = dailyReviewFor(s, plan(5), dayAt(5))!;
    expect(r.picks.at(-1)).toMatchObject({ objectiveId: "0.1", why: "prerequisite", questionIds: [missedId] });
    expect(r.questionIds.at(-1)).toBe(missedId);

    const before = masteryAll(s, dayAt(5));
    s = startSession(s, 5, dayAt(5));
    s = recordAttempt(s, { questionId: missedId, selected: QUESTION_BY_ID.get(missedId)!.correct, context: "session", ms: 20_000 }, dayAt(5, 2)).state;
    expect(masteryAll(s, dayAt(5))).toEqual(before);
    s = completeSession(s, dayAt(5, 50));
    expect(dailyReviewFor(s, plan(6), dayAt(6))!.picks.some((p) => p.why === "prerequisite")).toBe(false);
  });

  it("every question the review can serve exists, and every topic the plan lists was taught on an earlier day", () => {
    expect(QUESTIONS.length).toBeGreaterThan(500);
    const base = currentBundle();
    expect(validateContent(base).errors).toEqual([]);
    // Day 42 used to list 5.1, which Day 45 teaches. The validator now refuses a plan like that.
    const curriculum = base.curriculum.map((d) => (d.day === 42 ? { ...d, reviewObjectiveIds: ["4.7", "5.1"] } : d));
    expect(validateContent({ ...base, curriculum }).errors).toContain("day 42: lists objective 5.1 for review, but it is first taught on day 45");
  });
});
