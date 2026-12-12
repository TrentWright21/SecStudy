/**
 * Mock exam attempt: timing, answering, flagging, navigation and submission.
 *
 * Pure transitions on one ExamAttempt record. Two modes share one clock model:
 *   - realistic: the clock starts once and never stops, even if the page is
 *     closed. When it runs out the attempt is submitted as it stands.
 *   - split: the same exam time, but the clock can be paused between sittings.
 *
 * Elapsed exam time = activeMs + (now - runningSince), capped at the limit.
 */
import type { ExamAttempt } from "@/lib/state/types";

const ms = (iso: string) => new Date(iso).getTime();

export function examElapsedMs(a: ExamAttempt, now: Date): number {
  const running = a.runningSince ? Math.max(0, now.getTime() - ms(a.runningSince)) : 0;
  return Math.min(a.limitMs, a.activeMs + running);
}

export function examRemainingMs(a: ExamAttempt, now: Date): number {
  return a.limitMs - examElapsedMs(a, now);
}

export function isSubmitted(a: ExamAttempt): boolean {
  return a.submittedAt !== null;
}

export function isPaused(a: ExamAttempt): boolean {
  return !isSubmitted(a) && a.runningSince === null;
}

/** True when an open attempt has used all its time and must be submitted. */
export function isTimeUp(a: ExamAttempt, now: Date): boolean {
  return !isSubmitted(a) && examRemainingMs(a, now) <= 0;
}

/**
 * True while an exam is being sat: open, not paused and, for a one-sitting
 * exam, still inside its time. The tutor is refused while this holds.
 */
export function isBeingSat(a: ExamAttempt, now: Date): boolean {
  if (isSubmitted(a) || isPaused(a)) return false;
  return a.mode === "split" || !isTimeUp(a, now);
}

/** Answers can change only while the clock is running and time is left. */
export function canAnswer(a: ExamAttempt, now: Date): boolean {
  return !isSubmitted(a) && !isPaused(a) && !isTimeUp(a, now);
}

/** The instant the running clock reaches the limit; null while paused or submitted. */
function deadline(a: ExamAttempt): number | null {
  return a.runningSince ? ms(a.runningSince) + (a.limitMs - a.activeMs) : null;
}

export function newAttempt(args: { id: string; formId: string; mode: ExamAttempt["mode"]; questionIds: string[]; limitMs: number }, now: Date): ExamAttempt {
  if (args.questionIds.length === 0) throw new RangeError("an exam needs at least one question");
  const iso = now.toISOString();
  return {
    id: args.id,
    formId: args.formId,
    mode: args.mode,
    questionIds: [...args.questionIds],
    answers: {},
    flagged: [],
    timeMs: {},
    index: 0,
    shownAt: iso,
    limitMs: args.limitMs,
    startedAt: iso,
    activeMs: 0,
    runningSince: iso,
    submittedAt: null,
    expired: false,
  };
}

/** Credit the question on screen with the time since it was shown (never past the deadline). */
function settle(a: ExamAttempt, now: Date): ExamAttempt {
  if (!a.shownAt || isSubmitted(a)) return a;
  const end = Math.min(now.getTime(), deadline(a) ?? now.getTime());
  const spent = Math.max(0, end - ms(a.shownAt));
  const id = a.questionIds[a.index];
  return { ...a, timeMs: { ...a.timeMs, [id]: (a.timeMs[id] ?? 0) + spent }, shownAt: now.toISOString() };
}

/** Save a selection. An empty selection clears the answer. */
export function answer(a: ExamAttempt, questionId: string, selected: string[], now: Date): ExamAttempt {
  if (!canAnswer(a, now) || !a.questionIds.includes(questionId)) return a;
  const unique = [...new Set(selected)];
  const answers = { ...a.answers };
  if (unique.length) answers[questionId] = unique;
  else delete answers[questionId];
  return { ...a, answers };
}

export function toggleFlag(a: ExamAttempt, questionId: string): ExamAttempt {
  if (isSubmitted(a) || !a.questionIds.includes(questionId)) return a;
  return { ...a, flagged: a.flagged.includes(questionId) ? a.flagged.filter((x) => x !== questionId) : [...a.flagged, questionId] };
}

export function goTo(a: ExamAttempt, index: number, now: Date): ExamAttempt {
  if (isSubmitted(a) || isPaused(a) || !Number.isInteger(index) || index < 0 || index >= a.questionIds.length || index === a.index) return a;
  return { ...settle(a, now), index };
}

/** Stop the clock between sittings. Only a split exam can be paused. */
export function pause(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const settled = settle(a, now);
  return { ...settled, activeMs: examElapsedMs(a, now), runningSince: null, shownAt: null };
}

export function resume(a: ExamAttempt, now: Date): ExamAttempt {
  if (!isPaused(a)) return a;
  const iso = now.toISOString();
  return { ...a, runningSince: iso, shownAt: iso };
}

/**
 * Bank the running time of a split exam without stopping the clock, so little
 * is lost if the page closes before it can pause. A realistic exam needs no
 * checkpoint: its clock is the wall clock.
 */
export function checkpoint(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const settled = settle(a, now);
  return { ...settled, activeMs: examElapsedMs(a, now), runningSince: now.toISOString() };
}

/**
 * A split exam found running when the page loads was left open without a
 * pause. The time since the last checkpoint is not counted.
 */
export function reopen(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const iso = now.toISOString();
  return { ...a, runningSince: iso, shownAt: iso };
}

/** Close the attempt. If the clock had already run out, it is recorded as expired at the deadline. */
export function submit(a: ExamAttempt, now: Date): ExamAttempt {
  if (isSubmitted(a)) return a;
  const due = deadline(a);
  const expired = due !== null && now.getTime() >= due;
  const settled = settle(a, now);
  return {
    ...settled,
    activeMs: examElapsedMs(a, now),
    runningSince: null,
    shownAt: null,
    submittedAt: new Date(expired ? due : now.getTime()).toISOString(),
    expired,
  };
}

/**
 * A duration as minutes and seconds, e.g. "84:07". Time remaining rounds up
 * (so a fresh 90-minute exam reads 90:00 and 0:00 appears only when time is
 * up); time used rounds down.
 */
export function formatClock(durationMs: number, round: "up" | "down" = "down"): string {
  const seconds = Math.max(0, round === "up" ? Math.ceil(durationMs / 1000) : Math.floor(durationMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
