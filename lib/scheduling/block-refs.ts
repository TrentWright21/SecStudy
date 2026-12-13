/**
 * Values a study-day block's `ref` can take besides a lesson id, a PBQ set id
 * or a mock exam form id. Each one names content the session page builds from
 * the learner's own data or from the verified exam facts; none is a lesson.
 */
import { MIXED_UNSEEN_REF, WEAK_TOPICS_REF } from "./review-sets";

export { MIXED_UNSEEN_REF, WEAK_TOPICS_REF };

/** learn: how the exam and this course work (Day 1). */
export const ORIENTATION_REF = "orientation";
/** review: the acronym, port and formula flashcards in the deck (Day 59). */
export const SPRINT_CARDS_REF = "sprint-cards";
/** reflect: how well today's confidence marks matched the answers (Day 1). */
export const CONFIDENCE_REF = "confidence-check";
/** reflect: the diagnostic's results, with every answer open to review (Day 2). */
export const DIAGNOSTIC_RESULTS_REF = "diagnostic-results";
/** reflect: what the day's mock exam says to work on next (Days 52, 55, 58). */
export const EXAM_REVIEW_REF = "exam-review";
/** reflect: the exam-day checklist (Day 59). */
export const EXAM_DAY_REF = "exam-day-checklist";
/** reflect: the readiness benchmarks (Day 60). */
export const READINESS_REF = "readiness-review";

/** What each kind of block may name instead of a lesson, a set or a form. */
export const SPECIAL_REFS: Record<string, readonly string[]> = {
  learn: [ORIENTATION_REF],
  review: [SPRINT_CARDS_REF],
  check: [WEAK_TOPICS_REF, MIXED_UNSEEN_REF],
  reflect: [CONFIDENCE_REF, DIAGNOSTIC_RESULTS_REF, EXAM_REVIEW_REF, EXAM_DAY_REF, READINESS_REF],
};
