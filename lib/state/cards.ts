/**
 * One view over the two kinds of flashcard: the cards written for the course
 * (static content) and the learner's own cards (in AppState.customCards).
 * Pure functions; state changes are in actions.ts.
 */
import { FLASHCARD_BY_ID, OBJECTIVE_BY_ID, PREREQUISITE_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import type { Flashcard, Question } from "@/lib/content/schemas";
import { daysBetween, localDate } from "@/lib/scheduling/dates";
import { CUSTOM_CARD_LIMITS, type AppState, type CustomCard } from "./types";

export const CUSTOM_CARD_PREFIX = "cc-";
export const isCustomCardId = (id: string) => id.startsWith(CUSTOM_CARD_PREFIX);

/** What a review of the learner's own card is logged under, so that it can never match an exam objective. */
export const CUSTOM_REVIEW_TOPIC = "custom";

export interface DeckCard {
  id: string;
  front: string;
  back: string;
  note?: string;
  kind: Flashcard["kind"] | "custom";
  /** The topic it is filed under. A learner's own card may have none. */
  objectiveId: string | null;
  custom: boolean;
  /** For a learner's own card: the question it was made from, if any. */
  questionId: string | null;
}

/** The card with this id, written or the learner's own. */
export function deckCard(s: Pick<AppState, "customCards">, id: string): DeckCard | undefined {
  if (isCustomCardId(id)) {
    const c = s.customCards.find((x) => x.id === id);
    return c && { id: c.id, front: c.front, back: c.back, note: c.note || undefined, kind: "custom", objectiveId: c.objectiveId, custom: true, questionId: c.questionId };
  }
  const f = FLASHCARD_BY_ID.get(id);
  return f && { id: f.id, front: f.front, back: f.back, note: f.note, kind: f.kind, objectiveId: f.objectiveId, custom: false, questionId: null };
}

/** The learner's card made from this question, if there is one. */
export function customCardForQuestion(s: Pick<AppState, "customCards">, questionId: string): CustomCard | undefined {
  return s.customCards.find((c) => c.questionId === questionId);
}

export interface CustomCardInput {
  front: string;
  back: string;
  note?: string;
  objectiveId?: string | null;
  questionId?: string | null;
}

/** The input with its text trimmed and its topic and question dropped when they name nothing that exists. */
export function cleanCustomCard(input: CustomCardInput) {
  const objectiveId = input.objectiveId && (OBJECTIVE_BY_ID.has(input.objectiveId) || PREREQUISITE_BY_ID.has(input.objectiveId)) ? input.objectiveId : null;
  const questionId = input.questionId && QUESTION_BY_ID.has(input.questionId) ? input.questionId : null;
  return { front: input.front.trim(), back: input.back.trim(), note: (input.note ?? "").trim(), objectiveId, questionId };
}

/** Why this card cannot be saved, as messages for the form. Empty when it can. */
export function customCardProblems(input: CustomCardInput): string[] {
  const c = cleanCustomCard(input);
  const problems: string[] = [];
  if (!c.front) problems.push("Write the question for the front of the card.");
  if (!c.back) problems.push("Write the answer for the back of the card.");
  if (c.front.length > CUSTOM_CARD_LIMITS.front) problems.push(`The front is ${c.front.length} characters; the limit is ${CUSTOM_CARD_LIMITS.front}.`);
  if (c.back.length > CUSTOM_CARD_LIMITS.back) problems.push(`The back is ${c.back.length} characters; the limit is ${CUSTOM_CARD_LIMITS.back}.`);
  if (c.note.length > CUSTOM_CARD_LIMITS.note) problems.push(`The note is ${c.note.length} characters; the limit is ${CUSTOM_CARD_LIMITS.note}.`);
  return problems;
}

const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

/**
 * A first draft of a card made from a question: the stem on the front, the
 * correct answer on the back and the explanation as the note. The learner
 * edits it before saving. `needsRewrite` is set when the stem leans on an
 * exhibit, which a card cannot show.
 */
export function cardDraftFromQuestion(q: Question): CustomCardInput & { needsRewrite: boolean } {
  const answers = q.choices.filter((c) => q.correct.includes(c.id)).map((c) => c.text);
  return {
    front: clip(q.stem, CUSTOM_CARD_LIMITS.front),
    back: clip(answers.join("; "), CUSTOM_CARD_LIMITS.back),
    note: clip(q.explanation, CUSTOM_CARD_LIMITS.note),
    objectiveId: q.objectiveId,
    questionId: q.id,
    needsRewrite: Boolean(q.exhibit),
  };
}

// ------------------------------------------------------------ review history

export const RATING_NAMES = ["again", "hard", "good", "easy"] as const;

export interface CardReview {
  at: string;
  /** The learner's local date of the review. */
  date: string;
  rating: (typeof RATING_NAMES)[number];
  /** Predicted recall just before the review, 0..1; null on the first review of a card. */
  retrievability: number | null;
  /** Whole local days since the review before it; null for the first. */
  daysSincePrevious: number | null;
}

export interface CardHistory {
  /** Every logged review of the card, newest first. */
  reviews: CardReview[];
  /** How many of them were rated "again". */
  again: number;
}

/**
 * A card's reviews, read from the review log (the log is never trimmed, and a
 * deleted own card keeps its entries). Works for written cards and own cards.
 */
export function cardHistory(s: Pick<AppState, "reviewLog">, cardId: string): CardHistory {
  const log = s.reviewLog.filter((r) => r.cardId === cardId).sort((a, b) => a.at.localeCompare(b.at));
  const reviews: CardReview[] = log.map((r, i) => ({
    at: r.at,
    date: localDate(r.at),
    rating: RATING_NAMES[r.rating - 1],
    retrievability: r.retrievability,
    daysSincePrevious: i === 0 ? null : daysBetween(localDate(log[i - 1].at), localDate(r.at)),
  }));
  return { reviews: reviews.reverse(), again: log.filter((r) => r.rating === 1).length };
}
