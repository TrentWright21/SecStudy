/**
 * Transparent, heuristic mastery estimates per exam objective.
 *
 * This is NOT a validated psychometric model. It is a documented rule set
 * (docs/ARCHITECTURE.md#mastery) that combines evidence the app actually has:
 *
 *   - question accuracy, weighted by difficulty, recency (14-day half-life)
 *     and first-attempt vs. retry
 *   - the number of distinct questions answered (evidence)
 *   - flashcard retention (FSRS retrievability) for the objective's cards
 *   - time since the last correct answer
 *   - exam-mode results on performance-based questions (PBQs) for the
 *     objective, as a small share of the score once questions give it a base
 *
 * Completing a lesson alone never raises mastery above "Introduced". PBQs
 * alone never produce a score either: question evidence is still required.
 */
import type { QuestionAttempt, ReviewLog, SrsCardState } from "@/lib/state/types";
import { currentRetrievability } from "@/lib/srs/fsrs";

export const MASTERY_LEVELS = [
  "not-started",
  "introduced",
  "learning",
  "developing",
  "proficient",
  "mastered",
  "review-needed",
] as const;
export type MasteryLevel = (typeof MASTERY_LEVELS)[number];

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  "not-started": "Not started",
  introduced: "Introduced",
  learning: "Learning",
  developing: "Developing",
  proficient: "Proficient",
  mastered: "Mastered",
  "review-needed": "Review needed",
};

const DIFFICULTY_WEIGHT = { foundational: 0.7, intermediate: 1, advanced: 1.25, exam: 1.4 } as const;
const HALF_LIFE_DAYS = 14;
const DAY = 86_400_000;
/** Different questions an objective needs answered before its level can be Proficient or better. */
export const PROFICIENT_MIN_QUESTIONS = 6;
/** Share of the score that PBQ results carry: this much per exam-mode PBQ, up to the cap. */
export const PBQ_WEIGHT_EACH = 0.1;
export const PBQ_WEIGHT_MAX = 0.2;

/** One submitted exam-mode PBQ that exercises the objective. Guided attempts are not evidence: they come with hints and checks. */
export interface PbqEvidence {
  /** Share of the PBQ's points earned, 0..1. */
  fraction: number;
  /** When it was submitted (ISO time). */
  at: string;
  /** False when the learner had already submitted this PBQ before, so the solution had been seen. */
  first: boolean;
}

export interface MasteryInput {
  objectiveId: string;
  attempts: QuestionAttempt[];
  cards: SrsCardState[];
  reviews: ReviewLog[];
  lessonStarted: boolean;
  now: Date;
  /** Exam-mode PBQ results for this objective. Optional: without it the score is questions and flashcards only. */
  pbqs?: PbqEvidence[];
}

export interface MasteryResult {
  objectiveId: string;
  level: MasteryLevel;
  /** 0..100, null when there is no assessment evidence. */
  score: number | null;
  /** 0..1, how much evidence backs the score. */
  confidence: number;
  distinctQuestions: number;
  accuracy: number | null;
  retention: number | null;
  lastCorrectAt: string | null;
  /** Exam-mode PBQ evidence that went into the score. Absent when there was none. */
  pbq?: { count: number; averagePct: number; weightPct: number };
  reasons: string[];
  /** Why the level is "review-needed": the decay rules that fired. Empty at every other level. */
  slipping: string[];
}

export function computeMastery(input: MasteryInput): MasteryResult {
  const { objectiveId, now } = input;
  const attempts = input.attempts.filter((a) => a.objectiveId === objectiveId && a.context !== "diagnostic");
  const diagnostic = input.attempts.filter((a) => a.objectiveId === objectiveId && a.context === "diagnostic");
  const reasons: string[] = [];

  // --- Question accuracy -------------------------------------------------
  let wSum = 0;
  let wScore = 0;
  for (const a of attempts) {
    const ageDays = (now.getTime() - new Date(a.at).getTime()) / DAY;
    const recency = Math.pow(0.5, Math.max(0, ageDays) / HALF_LIFE_DAYS);
    const w = DIFFICULTY_WEIGHT[a.difficulty] * recency * (a.firstAttempt ? 1 : 0.6);
    wSum += w;
    wScore += w * a.score;
  }
  // Diagnostic answers count as weak evidence (they are one-off and partly guesses).
  for (const a of diagnostic) {
    const w = 0.3 * DIFFICULTY_WEIGHT[a.difficulty];
    wSum += w;
    wScore += w * a.score;
  }
  const accuracy = wSum > 0 ? wScore / wSum : null;
  const distinctQuestions = new Set(attempts.map((a) => a.questionId)).size;
  const hardCorrect = attempts.filter((a) => a.correct && (a.difficulty === "advanced" || a.difficulty === "exam")).length;

  // --- Flashcard retention ------------------------------------------------
  const reviewed = input.cards.filter((c) => c.reps > 0);
  const rs = reviewed.map((c) => currentRetrievability(c, now)).filter((r): r is number => r !== null);
  const retention = rs.length ? rs.reduce((s, r) => s + r, 0) / rs.length : null;

  // --- Recency ------------------------------------------------------------
  const lastCorrect = attempts.filter((a) => a.correct).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
  const daysSinceCorrect = lastCorrect ? (now.getTime() - new Date(lastCorrect.at).getTime()) / DAY : null;

  // --- PBQ results --------------------------------------------------------
  // Weighted like question attempts: newer counts more, a repeat counts less.
  const pbqs = input.pbqs ?? [];
  let pW = 0;
  let pScore = 0;
  for (const p of pbqs) {
    const ageDays = (now.getTime() - new Date(p.at).getTime()) / DAY;
    const w = Math.pow(0.5, Math.max(0, ageDays) / HALF_LIFE_DAYS) * (p.first ? 1 : 0.6);
    pW += w;
    pScore += w * Math.min(1, Math.max(0, p.fraction));
  }
  const pbqAccuracy = pW > 0 ? pScore / pW : null;
  const pbqWeight = Math.min(PBQ_WEIGHT_MAX, PBQ_WEIGHT_EACH * pbqs.length);

  // --- Combine --------------------------------------------------------------
  let score: number | null = null;
  let pbq: MasteryResult["pbq"];
  if (accuracy !== null) {
    score = retention !== null ? 0.75 * accuracy + 0.25 * retention : accuracy;
    if (pbqAccuracy !== null) {
      score = (1 - pbqWeight) * score + pbqWeight * pbqAccuracy;
      pbq = { count: pbqs.length, averagePct: Math.round(pbqAccuracy * 100), weightPct: Math.round(pbqWeight * 100) };
    }
    score = Math.round(score * 100);
  }
  const confidence = Math.min(1, distinctQuestions / 10) * (retention !== null ? 1 : 0.85);

  // Recent trend: last 5 independent attempts.
  const recent = [...attempts].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 5);
  const recentAcc = recent.length ? recent.reduce((s, a) => s + a.score, 0) / recent.length : null;

  let level: MasteryLevel;
  const decay: string[] = [];
  if (attempts.length === 0 && diagnostic.length === 0 && !input.lessonStarted) {
    level = "not-started";
    reasons.push("No lesson progress or answers yet.");
  } else if (distinctQuestions < 3 || score === null) {
    level = "introduced";
    reasons.push(
      distinctQuestions === 0
        ? "Lesson started, but no practice questions answered yet."
        : `Only ${distinctQuestions} question(s) answered; at least 3 are needed for an estimate.`,
    );
  } else {
    if (score < 60) level = "learning";
    else if (score < 75) level = "developing";
    else if (score < 90) level = "proficient";
    else level = "mastered";
    reasons.push(`Weighted accuracy ${Math.round((accuracy ?? 0) * 100)}% across ${distinctQuestions} distinct questions.`);
    if (retention !== null) reasons.push(`Average flashcard recall probability ${Math.round(retention * 100)}%.`);
    if (pbq) reasons.push(`Exam-mode PBQs on this objective: ${pbq.averagePct}% across ${pbq.count} (${pbq.weightPct}% of the score).`);

    // Evidence gates: high levels require enough, and hard enough, evidence.
    if ((level === "proficient" || level === "mastered") && distinctQuestions < PROFICIENT_MIN_QUESTIONS) {
      level = "developing";
      reasons.push(`Capped at Developing: fewer than ${PROFICIENT_MIN_QUESTIONS} distinct questions answered.`);
    }
    if (level === "mastered" && (distinctQuestions < 10 || hardCorrect < 2)) {
      level = "proficient";
      reasons.push("Capped at Proficient: Mastered needs 10+ questions including 2+ advanced or exam-level correct answers.");
    }

    // Decay: previously strong topics that are slipping.
    const slipping =
      (retention !== null && retention < 0.7) ||
      (daysSinceCorrect !== null && daysSinceCorrect > 21) ||
      (recentAcc !== null && recent.length >= 4 && recentAcc < 0.6 && score >= 60);
    if (slipping && (level === "proficient" || level === "mastered" || level === "developing")) {
      level = "review-needed";
      if (retention !== null && retention < 0.7) decay.push("Flashcard recall has dropped below 70%.");
      if (daysSinceCorrect !== null && daysSinceCorrect > 21) decay.push(`No correct answer in ${Math.round(daysSinceCorrect)} days.`);
      if (recentAcc !== null && recentAcc < 0.6) decay.push(`Recent accuracy is ${Math.round(recentAcc * 100)}%.`);
      reasons.push(...decay);
    }
  }

  return {
    objectiveId,
    level,
    score,
    confidence,
    distinctQuestions,
    accuracy,
    retention,
    lastCorrectAt: lastCorrect?.at ?? null,
    ...(pbq ? { pbq } : {}),
    reasons,
    slipping: decay,
  };
}

/** Domain-level rollup weighted by each objective's evidence. */
export function rollup(results: MasteryResult[]): { score: number | null; covered: number; total: number } {
  const scored = results.filter((r) => r.score !== null);
  if (!scored.length) return { score: null, covered: 0, total: results.length };
  const w = scored.reduce((s, r) => s + Math.max(0.1, r.confidence), 0);
  const v = scored.reduce((s, r) => s + (r.score ?? 0) * Math.max(0.1, r.confidence), 0);
  return { score: Math.round(v / w), covered: scored.length, total: results.length };
}
