/**
 * Spaced repetition using FSRS via the ts-fsrs library.
 * We store cards in a JSON-safe shape (ISO strings) so they persist in IndexedDB
 * and survive export/import.
 */
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from "ts-fsrs";
import type { SrsCardState } from "@/lib/state/types";

export { Rating, State };
export type RatingName = "again" | "hard" | "good" | "easy";

export const RATING_BY_NAME: Record<RatingName, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

/** 90% target retention is the FSRS default and a sensible exam-prep target. */
const scheduler = fsrs({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: false });

export function newCardState(cardId: string, now: Date): SrsCardState {
  return toState(cardId, createEmptyCard(now));
}

function toCard(s: SrsCardState): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsed_days,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state as State,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  };
}

function toState(cardId: string, c: Card, keep?: Pick<SrsCardState, "bookmarked" | "note">): SrsCardState {
  return {
    cardId,
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps ?? 0,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? c.last_review.toISOString() : null,
    bookmarked: keep?.bookmarked ?? false,
    note: keep?.note ?? "",
  };
}

export interface ReviewResult {
  next: SrsCardState;
  /** Probability of recall at review time, null for a brand-new card. */
  retrievability: number | null;
}

export function review(state: SrsCardState, rating: RatingName, now: Date): ReviewResult {
  const card = toCard(state);
  const retrievability = state.state === State.New ? null : scheduler.get_retrievability(card, now, false);
  const { card: next } = scheduler.next(card, now, RATING_BY_NAME[rating]);
  return { next: toState(state.cardId, next, state), retrievability };
}

/** Preview the interval each rating would produce, for button labels. */
export function previewIntervals(state: SrsCardState, now: Date): Record<RatingName, string> {
  const preview = scheduler.repeat(toCard(state), now);
  const fmt = (d: Date) => humanInterval(d.getTime() - now.getTime());
  return {
    again: fmt(preview[Rating.Again].card.due),
    hard: fmt(preview[Rating.Hard].card.due),
    good: fmt(preview[Rating.Good].card.due),
    easy: fmt(preview[Rating.Easy].card.due),
  };
}

export function currentRetrievability(state: SrsCardState, now: Date): number | null {
  if (state.state === State.New) return null;
  return scheduler.get_retrievability(toCard(state), now, false);
}

export function isDue(state: SrsCardState, now: Date): boolean {
  return new Date(state.due).getTime() <= now.getTime();
}

export function humanInterval(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000));
  if (min < 60) return `${min}m`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 31) return `${d}d`;
  const mo = Math.round(d / 30);
  return `${mo}mo`;
}
