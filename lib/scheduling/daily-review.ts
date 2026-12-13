/**
 * The review questions that open a teaching day: a few questions on earlier
 * topics, served in the day's review block after the flashcards that are due.
 *
 * A pure rule (docs/ARCHITECTURE.md, "Daily review questions"). It takes up to
 * two topics, and says why it took each:
 *
 *   1. One topic the learner's own record shows as slipping or weak. Slipping
 *      topics (mastery level "review needed") come before other weak ones, and
 *      inside each group the topic that has gone longest without practice comes
 *      first, so weak topics take turns instead of one being served every day.
 *   2. The topic the plan lists for review that day, so every earlier topic
 *      comes round again even when nothing has flagged it. When the plan lists
 *      none that can be served, a second weak topic takes the place.
 *
 * Then, apart from those, one prerequisite question last answered wrong, when
 * there is one: that is how a missed prerequisite question comes back.
 *
 * Only lessons already taught are drawn on, never today's own lesson, and only
 * the practice and lesson-check pools, so the diagnostic and the mock exams
 * stay out. Questions met before come first (missed last time, then answered
 * right longest ago); a never-answered question is used only when a topic has
 * nothing else, which leaves unseen questions for the review days that are
 * built on them (Days 53 and 60). One exception: a topic that is weak only
 * because too few different questions have been answered on it gets its
 * never-answered questions before its old right answers, since repeating the
 * same questions would never add the evidence it lacks.
 */
import type { Question } from "@/lib/content/schemas";
import { MASTERY_LABEL, PROFICIENT_MIN_QUESTIONS, type MasteryLevel } from "@/lib/mastery/mastery";
import type { QuestionAttempt } from "@/lib/state/types";

/** Topics a day's review takes at most (the prerequisite question is extra). */
export const REVIEW_TOPICS = 2;
/** Questions served on each topic. */
export const REVIEW_QUESTIONS_EACH = 2;

const REVIEWABLE = new Set<string>(["practice", "lesson-check"]);

export type ReviewWhy = "slipping" | "weak" | "planned" | "prerequisite";

export const REVIEW_WHY_LABEL: Record<ReviewWhy, string> = {
  slipping: "Slipping",
  weak: "Weak",
  planned: "On today's plan",
  prerequisite: "Missed prerequisite",
};

export interface ReviewPick {
  /** An exam objective, or a prerequisite topic for a pick of the "prerequisite" kind. */
  objectiveId: string;
  why: ReviewWhy;
  /** One or two sentences that say why this topic is being reviewed today, from the learner's own record or the plan. */
  reason: string;
  questionIds: string[];
}

export interface DailyReview {
  picks: ReviewPick[];
  /** Every question to serve, the topics taken in turn, a prerequisite question last. */
  questionIds: string[];
}

/** A topic the learner's record shows as weak (lib/state/derived.ts, weakAreas), with what the reason needs. */
export interface WeakTopic {
  objectiveId: string;
  level: MasteryLevel;
  score: number | null;
  distinctQuestions: number;
  /** The decay rules that fired, when the level is "review-needed". */
  slipping: string[];
}

export interface DailyReviewInput {
  /** The study day being opened. */
  day: number;
  questions: Question[];
  attempts: QuestionAttempt[];
  /** Weak topics, most pressing first. */
  weak: WeakTopic[];
  /** The objectives the plan lists for review on this day, in the plan's order. */
  planned: string[];
  /** Lessons taught on earlier days that are finished: the day that taught each, and how many days ago it was finished. */
  taught: Map<string, { day: number; daysAgo: number }>;
  /** Objectives another block of the same day already quizzes; they are left alone here. */
  skipObjectiveIds?: string[];
  /** Prerequisite topics. Their questions belong to no exam objective and count toward no score. */
  prerequisiteIds?: string[];
  /** Whole days from a stored time to today, by the learner's own calendar. */
  daysSince: (iso: string) => number;
  /** When the current session started. A question answered since then is not served again. */
  since: string;
}

const ago = (days: number) => (days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);

export function dailyReview(input: DailyReviewInput): DailyReview {
  const skip = new Set(input.skipObjectiveIds ?? []);
  const prerequisite = new Set(input.prerequisiteIds ?? []);

  // The latest answer to each question, and when each topic was last practised.
  const latest = new Map<string, QuestionAttempt>();
  const lastOn = new Map<string, string>();
  for (const a of input.attempts) {
    const seen = latest.get(a.questionId);
    if (!seen || a.at > seen.at) latest.set(a.questionId, a);
    if (a.context !== "diagnostic" && a.at > (lastOn.get(a.objectiveId) ?? "")) lastOn.set(a.objectiveId, a.at);
  }
  const restDays = (objectiveId: string) => {
    const at = lastOn.get(objectiveId);
    return at === undefined ? null : input.daysSince(at);
  };

  /**
   * A topic's questions from lessons already taught, in the order they are served: missed last time, then answered
   * right, then never answered. With `newFirst`, never-answered questions come before the ones answered right.
   */
  const ranked = (objectiveId: string, newFirst: boolean): Question[] => {
    const pool = input.questions.filter(
      (q) => REVIEWABLE.has(q.pool) && q.objectiveId === objectiveId && input.taught.has(q.lessonId) && !((latest.get(q.id)?.at ?? "") >= input.since),
    );
    const bucket = (q: Question) => {
      const a = latest.get(q.id);
      if (!a) return newFirst ? 1 : 2;
      return a.correct ? (newFirst ? 2 : 1) : 0;
    };
    return pool.sort((x, y) => {
      const bx = bucket(x);
      const by = bucket(y);
      if (bx !== by) return bx - by;
      // The answer given longest ago first: it has had the most time to fade.
      const ax = latest.get(x.id)?.at ?? "";
      const ay = latest.get(y.id)?.at ?? "";
      return ax !== ay ? ax.localeCompare(ay) : x.id.localeCompare(y.id);
    });
  };

  const picks: ReviewPick[] = [];
  const take = (objectiveId: string, why: ReviewWhy, reason: () => string, newFirst = false): boolean => {
    if (skip.has(objectiveId) || prerequisite.has(objectiveId) || picks.some((p) => p.objectiveId === objectiveId)) return false;
    const questionIds = ranked(objectiveId, newFirst)
      .slice(0, REVIEW_QUESTIONS_EACH)
      .map((q) => q.id);
    if (!questionIds.length) return false;
    picks.push({ objectiveId, why, reason: reason(), questionIds });
    return true;
  };

  // Weak topics in the order they take their turn: slipping ones first, then the rest; inside each group the one
  // left longest without practice first. The sort is stable, so equal rests keep the "most pressing first" order.
  const rest = (w: WeakTopic) => restDays(w.objectiveId) ?? Number.MAX_SAFE_INTEGER;
  const queue = [...input.weak].sort((a, b) => Number(b.level === "review-needed") - Number(a.level === "review-needed") || rest(b) - rest(a));
  /** Weak for want of evidence: too few different questions answered for the level to rise, whatever the score. */
  const thin = (w: WeakTopic) => w.level !== "review-needed" && w.distinctQuestions < PROFICIENT_MIN_QUESTIONS;
  const weakReason = (w: WeakTopic) => () => {
    const days = restDays(w.objectiveId);
    const last = days === null ? "" : ` Last practised ${ago(days)}.`;
    if (w.level === "review-needed" && w.slipping.length) return `${w.slipping.join(" ")}${last}`;
    if (thin(w)) {
      const n = w.distinctQuestions;
      const score = w.score === null ? "" : ` Score so far: ${w.score}%.`;
      return `Only ${n} different question${n === 1 ? "" : "s"} answered on it so far, and ${PROFICIENT_MIN_QUESTIONS} are needed before it can count as Proficient, so questions you have not met come first.${score}${last}`;
    }
    return `Mastery score ${w.score}% from ${w.distinctQuestions} different questions, which is ${MASTERY_LABEL[w.level]}: below Proficient.${last}`;
  };
  const takeWeak = () => queue.some((w) => take(w.objectiveId, w.level === "review-needed" ? "slipping" : "weak", weakReason(w), thin(w)));

  // 1. One topic the record shows as slipping or weak.
  takeWeak();

  // 2. The plan's review topics for the day.
  const firstTaught = (objectiveId: string) => {
    let first: { day: number; daysAgo: number } | undefined;
    for (const q of input.questions) {
      if (q.objectiveId !== objectiveId) continue;
      const t = input.taught.get(q.lessonId);
      if (t && (!first || t.day < first.day)) first = t;
    }
    return first;
  };
  for (const objectiveId of input.planned) {
    if (picks.length >= REVIEW_TOPICS) break;
    take(objectiveId, "planned", () => {
      const t = firstTaught(objectiveId);
      return `Day ${input.day}'s plan comes back to it.${t ? ` First taught on Day ${t.day}, ${ago(t.daysAgo)}.` : ""}`;
    });
  }

  // A place the plan could not fill goes to further weak topics.
  while (picks.length < REVIEW_TOPICS) if (!takeWeak()) break;

  // The topics take turns, so the set does not run one topic at a time.
  const questionIds: string[] = [];
  for (let k = 0; k < REVIEW_QUESTIONS_EACH; k++) for (const p of picks) if (p.questionIds[k]) questionIds.push(p.questionIds[k]);

  // One prerequisite question last answered wrong, the oldest miss first.
  const missed = input.questions
    .filter((q) => prerequisite.has(q.objectiveId) && REVIEWABLE.has(q.pool) && input.taught.has(q.lessonId))
    .filter((q) => {
      const a = latest.get(q.id);
      return a !== undefined && !a.correct && a.at < input.since;
    })
    .sort((x, y) => latest.get(x.id)!.at.localeCompare(latest.get(y.id)!.at) || x.id.localeCompare(y.id))[0];
  if (missed) {
    const t = input.taught.get(missed.lessonId)!;
    picks.push({
      objectiveId: missed.objectiveId,
      why: "prerequisite",
      reason: `You missed this question from Day ${t.day} the last time you answered it. It is prerequisite material and counts toward no score.`,
      questionIds: [missed.id],
    });
    questionIds.push(missed.id);
  }

  return { picks, questionIds };
}
