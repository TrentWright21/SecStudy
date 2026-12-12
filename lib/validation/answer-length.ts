import type { Question } from "@/lib/content/schemas";

/**
 * How often the correct choice is the longest one.
 *
 * Writers tend to qualify the right answer and keep the wrong ones short, so
 * "pick the longest" becomes a way to score without knowing the material. On
 * a mock exam that inflates the result. With four choices of unrelated length
 * the correct one would be the longest about a quarter of the time.
 *
 * Only single-answer questions are counted, and a tie for longest is not a tell.
 */
export interface AnswerLengthStat {
  /** Single-answer questions examined. */
  single: number;
  /** Of those, the number whose correct choice is strictly longer than every other choice. */
  correctLongest: number;
  /** `correctLongest` as a whole percentage of `single`, or 0 when there are none. */
  pct: number;
  /** What chance alone would give: the average of 1 / (number of choices), as a whole percentage. */
  chancePct: number;
}

export function answerLengthStat(questions: Question[]): AnswerLengthStat {
  const single = questions.filter((q) => q.type === "single" && q.correct.length === 1);
  let correctLongest = 0;
  let chance = 0;
  for (const q of single) {
    const right = q.choices.find((c) => c.id === q.correct[0]);
    if (!right) continue;
    const others = q.choices.filter((c) => c.id !== right.id).map((c) => c.text.length);
    if (others.length && right.text.length > Math.max(...others)) correctLongest++;
    chance += 1 / q.choices.length;
  }
  return {
    single: single.length,
    correctLongest,
    pct: single.length ? Math.round((100 * correctLongest) / single.length) : 0,
    chancePct: single.length ? Math.round((100 * chance) / single.length) : 0,
  };
}

/** A ready mock exam form, or a question pool, is reported when its correct choice is the longest this often or more. */
export const ANSWER_LENGTH_WARN_PCT = 40;

/** A question pool with fewer single-answer questions than this is measured but never warned about. */
export const ANSWER_LENGTH_MIN_SAMPLE = 20;
