/** Shared by unit and browser tests: sit a mock exam with the app's own state functions. No browser code here. */
import { QUESTION_BY_ID } from "../../lib/content";
import { answerExam, goToExamQuestion, openExam, startExam, submitExam } from "../../lib/state/actions";
import type { AppState } from "../../lib/state/types";

/**
 * Sit a mock exam form and submit it. `miss(objectiveId, nth)` says whether the
 * nth question of an objective (from 0, in the order served) is answered wrong.
 */
export function sitForm(s: AppState, formId: string, miss: (objectiveId: string, nth: number) => boolean, start: Date, minutes = 80): AppState {
  s = startExam(s, { formId, mode: "realistic" }, start);
  // Leave the performance-based questions untouched and go to the first question, so the time is not counted as time on a PBQ.
  s = goToExamQuestion(s, openExam(s)!.pbqIds.length, start);
  const seen = new Map<string, number>();
  for (const id of openExam(s)!.questionIds) {
    const q = QUESTION_BY_ID.get(id)!;
    const nth = seen.get(q.objectiveId) ?? 0;
    seen.set(q.objectiveId, nth + 1);
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    s = answerExam(s, id, miss(q.objectiveId, nth) ? [wrong] : q.correct, start);
  }
  return submitExam(s, new Date(start.getTime() + minutes * 60_000));
}
