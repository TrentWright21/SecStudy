/**
 * Builds the progress summary in the browser from the learner's record. Kept apart from
 * learner.ts so the server route does not load the whole record's arithmetic.
 */
import { LESSON_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { completedDays } from "@/lib/state/actions";
import { daysUntilExam, dueCardIds, examSittings, flashcardRetention, scheduleFor, weakAreas } from "@/lib/state/derived";
import type { AppState } from "@/lib/state/types";
import { LEARNER_LIMITS, type LearnerSummary } from "./learner";

const OBJECTIVE = /^[1-5]\.[1-9]$/;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));

export function learnerSummary(s: AppState, now: Date): LearnerSummary {
  // The latest answer to each question; a question is "missed" while that answer is wrong.
  const latest = new Map<string, { at: string; correct: boolean }>();
  for (const a of s.attempts) {
    const seen = latest.get(a.questionId);
    if (!seen || a.at >= seen.at) latest.set(a.questionId, { at: a.at, correct: a.correct });
  }
  const missed = [...latest]
    .filter(([id, v]) => !v.correct && QUESTION_BY_ID.has(id))
    .sort((a, b) => (a[1].at < b[1].at ? 1 : -1))
    .slice(0, LEARNER_LIMITS.missed)
    .map(([id]) => id);

  const taught = new Set<string>();
  for (const a of s.attempts) if (OBJECTIVE.test(a.objectiveId)) taught.add(a.objectiveId);
  for (const id of Object.keys(s.lessons)) for (const o of lessonObjectives(id)) taught.add(o);

  const recall = flashcardRetention(s, now).recall;
  return {
    studyDay: scheduleFor(s, now).nextDay,
    daysDone: Object.keys(completedDays(s)).length,
    daysToExam: clamp(daysUntilExam(s, now), -1000, 1000),
    taught: [...taught].sort().slice(0, LEARNER_LIMITS.taught),
    weak: weakAreas(s, now)
      .slice(0, LEARNER_LIMITS.weak)
      .map((w) => ({ objectiveId: w.m.objectiveId, level: w.m.level, score: w.m.score === null ? null : clamp(w.m.score, 0, 100) })),
    missed,
    cards: { due: Math.min(10_000, dueCardIds(s, now).length), recallPct: recall === null ? null : clamp(recall * 100, 0, 100) },
    exams: examSittings(s)
      .slice(-LEARNER_LIMITS.exams)
      .map((x) => ({ formId: x.formId, pct: clamp(x.pctCorrect, 0, 100) })),
  };
}

function lessonObjectives(lessonId: string): string[] {
  return (LESSON_BY_ID.get(lessonId)?.objectiveIds ?? []).filter((o) => OBJECTIVE.test(o));
}

/** What the summary holds, in words, for the line under the tutor that says what is sent. */
export const LEARNER_SUMMARY_PARTS =
  "your next study day and days to the exam, which objectives you have studied, your five weakest objectives with their scores, the five questions you most recently got wrong, how many flashcards are due and your recall rate, and your mock exam percentages";
