/**
 * A study record with something on every page, for the browser tests that
 * open each screen (accessibility, phone layout). It is built on the state the
 * app made at onboarding, with the app's own state functions, and dated back
 * from `now`: twelve study days done, answers on eight objectives (a third of
 * them wrong), sixty cards in the deck with reviews, two mock exams sat, one
 * card of the learner's own, a note on a lesson and one on a question, and one
 * study day moved by hand.
 */
import { FLASHCARDS, QUESTIONS } from "../../lib/content";
import { addCustomCard, completeSession, introduceCards, recordAttempt, rescheduleDay, reviewCard, startSession, upsertNote } from "../../lib/state/actions";
import { addDays, toISODate } from "../../lib/scheduling/dates";
import type { AppState } from "../../lib/state/types";
import { sitForm } from "./sittings";

export const RECORD_LESSON = "les-1-3-pki-certificates";
export const RECORD_OBJECTIVES = ["1.1", "1.2", "1.3", "2.1", "2.2", "2.3", "3.1", "4.1"];

export function fullRecord(base: AppState, now: Date, theme: "dark" | "light" = "dark"): AppState {
  const ago = (days: number, hours = 0) => new Date(now.getTime() - days * 86_400_000 + hours * 3_600_000);
  let s: AppState = { ...base, settings: { ...base.settings, startDate: toISODate(ago(20)), examDate: addDays(toISODate(now), 45), theme } };
  for (let day = 1; day <= 12; day++) {
    const start = ago(20 - day, -2);
    s = completeSession(startSession(s, day, start), new Date(start.getTime() + 55 * 60_000));
  }
  let n = 0;
  for (const objectiveId of RECORD_OBJECTIVES) {
    for (const q of QUESTIONS.filter((x) => x.objectiveId === objectiveId && x.pool === "practice").slice(0, 9)) {
      const right = n++ % 3 !== 0;
      const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
      s = recordAttempt(s, { questionId: q.id, selected: right ? q.correct : [wrong], context: "quiz", ms: 40_000, confidence: right ? "high" : "low" }, ago(15 - (n % 10))).state;
    }
  }
  const cards = FLASHCARDS.slice(0, 60).map((f) => f.id);
  s = introduceCards(s, cards, ago(14));
  cards.forEach((id, i) => {
    s = reviewCard(s, id, i % 5 === 0 ? "again" : "good", ago(13));
    if (i % 2 === 0) s = reviewCard(s, id, i % 7 === 0 ? "hard" : "good", ago(6));
  });
  s = sitForm(s, "mock-1", (_objective, nth) => nth % 4 === 0, ago(3));
  s = sitForm(s, "mock-2", (_objective, nth) => nth % 6 === 0, ago(1));
  s = addCustomCard(s, { front: "Which port does SSH use?", back: "TCP 22", note: "It replaced Telnet on TCP 23.", objectiveId: "4.5" }, ago(2)).state;
  s = upsertNote(s, { title: "PKI chain", body: "Chain: **leaf**, intermediate, root.\n- CRL is a list", tags: ["pki"], lessonId: RECORD_LESSON }, ago(2));
  s = upsertNote(s, { title: "A question I missed", body: "Read the last line first.", tags: [], questionId: QUESTIONS.find((q) => q.pool === "practice" && q.objectiveId === "2.1")!.id }, ago(1));
  s = rescheduleDay(s, 20, addDays(toISODate(now), 30), now);
  return s;
}
