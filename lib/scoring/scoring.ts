/**
 * Question scoring.
 *
 * Single-answer: 1 or 0.
 * Multiple-response: partial credit = max(0, (correct picks - wrong picks) / number of keys).
 * Picking every option therefore cannot earn credit. `correct` is true only
 * for an exact match. CompTIA does not publish its MCQ partial-credit rules;
 * this is our documented practice-mode rule, and mock exams report both.
 */
export interface Scorable {
  type: "single" | "multiple";
  correct: string[];
}

export function scoreAnswer(q: Scorable, selected: string[]): { correct: boolean; score: number } {
  const keys = new Set(q.correct);
  const picks = new Set(selected);
  const exact = keys.size === picks.size && [...keys].every((k) => picks.has(k));
  if (q.type === "single") return { correct: exact, score: exact ? 1 : 0 };
  let right = 0;
  let wrong = 0;
  for (const p of picks) {
    if (keys.has(p)) right++;
    else wrong++;
  }
  const score = Math.max(0, (right - wrong) / keys.size);
  return { correct: exact, score: exact ? 1 : Math.min(score, 0.99) };
}
