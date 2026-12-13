/**
 * A small, fixed study history for the analytics tests. The unit tests build it
 * on an empty state; the browser test builds it on the state the app made at
 * onboarding. Times are in the middle of the UTC day, so every date is the same
 * in UTC and in U.S. time zones.
 *
 * The plan starts Monday 2027-01-04 with study on weekdays, 60 minutes a day.
 *   Mon Jan 4   Day 1 (diagnostic, no objective), 60 min
 *   Tue Jan 5   Day 2 (diagnostic), 30 min
 *   Wed Jan 6   nothing
 *   Thu Jan 7   three answers on 1.1 (two right), no study day
 *   Fri Jan 8   Day 4 (objective 1.1), 40 min; three cards reviewed for the first time
 *   Sat Jan 9   the same three cards again: two recalled, one not
 *   Sun Jan 10  nothing
 *   Mon Jan 11  Day 5 (1.1), 50 min, and Day 6 (1.2), 30 min
 *   Tue Jan 12  "now": nothing yet
 */
import { QUESTIONS, QUESTION_BY_ID } from "../../lib/content";
import { completeSession, introduceCards, recordAttempt, reviewCard, startSession } from "../../lib/state/actions";
import type { AppState } from "../../lib/state/types";

export const at = (date: string, time = "15:00") => new Date(`${date}T${time}:00Z`);
export const HISTORY_NOW = at("2027-01-12");
export const HISTORY_CARDS = ["fc-1-1-001", "fc-1-1-002", "fc-1-1-003"];

export const wrongOf = (id: string) => {
  const q = QUESTION_BY_ID.get(id)!;
  return [q.choices.find((c) => !q.correct.includes(c.id))!.id];
};

export const answer = (s: AppState, id: string, right: boolean, when: Date, confidence: "low" | "medium" | "high" | null = null) =>
  recordAttempt(s, { questionId: id, selected: right ? QUESTION_BY_ID.get(id)!.correct : wrongOf(id), context: "quiz", ms: 1000, confidence }, when).state;

/** Start a study day and complete it `minutes` later. */
export function studyDay(s: AppState, day: number, date: string, minutes: number, time = "15:00"): AppState {
  const start = at(date, time);
  return completeSession(startSession(s, day, start), new Date(start.getTime() + minutes * 60_000));
}

/** Single-answer practice questions on an objective, in file order. */
export const practice = (objectiveId: string) => QUESTIONS.filter((q) => q.objectiveId === objectiveId && q.pool === "practice" && q.type === "single");

/** The three questions on 1.1 answered on Jan 7. The third is the one missed. */
export const HISTORY_QUESTIONS = practice("1.1").slice(0, 3);

export function studyHistory(base: AppState): AppState {
  let s: AppState = { ...base, settings: { ...base.settings, startDate: "2027-01-04", examDate: "2027-03-06", minutesPerDay: 60, studyDays: [1, 2, 3, 4, 5] } };
  s = studyDay(s, 1, "2027-01-04", 60);
  s = studyDay(s, 2, "2027-01-05", 30);
  s = answer(s, HISTORY_QUESTIONS[0].id, true, at("2027-01-07"), "high");
  s = answer(s, HISTORY_QUESTIONS[1].id, true, at("2027-01-07"));
  s = answer(s, HISTORY_QUESTIONS[2].id, false, at("2027-01-07"), "high");
  s = studyDay(s, 4, "2027-01-08", 40);
  s = introduceCards(s, HISTORY_CARDS, at("2027-01-08", "16:00"));
  for (const id of HISTORY_CARDS) s = reviewCard(s, id, "good", at("2027-01-08", "16:10"));
  s = reviewCard(s, HISTORY_CARDS[0], "good", at("2027-01-09"));
  s = reviewCard(s, HISTORY_CARDS[1], "good", at("2027-01-09"));
  s = reviewCard(s, HISTORY_CARDS[2], "again", at("2027-01-09"));
  s = studyDay(s, 5, "2027-01-11", 50, "14:00");
  s = studyDay(s, 6, "2027-01-11", 30, "16:00");
  return s;
}
